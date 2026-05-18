package handlers

import (
	"fmt"
	"math"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/warung_lia/kasirku/internal/middleware"
	"github.com/warung_lia/kasirku/internal/models"
)

// CreateOrder creates a pending order with all items.
// POST /api/orders
func (h *Handler) CreateOrder(c *gin.Context) {
	cl := middleware.GetClaims(c)

	var req models.CreateOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Calculate totals
	var subtotal float64
	for _, it := range req.Items {
		subtotal += it.Price * float64(it.Quantity)
	}

	// Fetch tenant tax rate
	var taxRate float64
	h.DB.QueryRow("SELECT tax_rate FROM tenants WHERE id = ?", cl.TenantID).Scan(&taxRate)
	taxRate = taxRate / 100.0

	discountAmount := req.DiscountAmount
	taxable := subtotal - discountAmount
	taxAmount := math.Round(taxable * taxRate)
	total := taxable + taxAmount

	// Insert order
	res, err := h.DB.Exec(
		`INSERT INTO orders
		 (tenant_id, order_number, type, table_number, status, cashier_id, cashier_name,
		  subtotal, discount_amount, discount_type, discount_reason, tax_amount, total, notes)
		 VALUES (?, '', ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		cl.TenantID,
		req.Type, req.TableNumber,
		cl.UserID, cl.Name,
		subtotal, discountAmount, req.DiscountType, req.DiscountReason,
		taxAmount, total,
		req.Notes,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	orderID, _ := res.LastInsertId()

	// Set order number based on ID
	orderNumber := fmt.Sprintf("#%04d", orderID)
	h.DB.Exec("UPDATE orders SET order_number = ? WHERE id = ?", orderNumber, orderID)

	// Insert order items
	for _, it := range req.Items {
		h.DB.Exec(
			`INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, note, subtotal)
			 VALUES (?, ?, ?, ?, ?, ?, ?)`,
			orderID, it.MenuItemID, it.Name, it.Price, it.Quantity, it.Note,
			it.Price*float64(it.Quantity),
		)
	}

	order, err := h.fetchOrder(orderID, cl.TenantID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "order created but fetch failed"})
		return
	}
	c.JSON(http.StatusCreated, order)
}

// PayOrder marks an order as paid with payment details.
// POST /api/orders/:id/pay
func (h *Handler) PayOrder(c *gin.Context) {
	cl := middleware.GetClaims(c)
	orderID := c.Param("id")

	var req models.PayOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify order belongs to tenant and is pending
	var status string
	var total float64
	err := h.DB.QueryRow(
		"SELECT status, total FROM orders WHERE id = ? AND tenant_id = ?",
		orderID, cl.TenantID,
	).Scan(&status, &total)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
		return
	}
	if status != "pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "order is not pending"})
		return
	}

	changeAmount := 0.0
	if req.PaymentMethod == "cash" {
		changeAmount = req.CashReceived - total
		if changeAmount < 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "cash received is less than total"})
			return
		}
	}

	now := time.Now()
	_, err = h.DB.Exec(
		`UPDATE orders
		 SET status='paid', payment_method=?, cash_received=?, change_amount=?, paid_at=?
		 WHERE id = ? AND tenant_id = ?`,
		req.PaymentMethod, req.CashReceived, changeAmount, now,
		orderID, cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	idInt := int64(0)
	fmt.Sscan(orderID, &idInt)
	order, _ := h.fetchOrder(idInt, cl.TenantID)
	c.JSON(http.StatusOK, order)
}

// VoidOrder marks a paid order as void (admin only).
// POST /api/orders/:id/void
func (h *Handler) VoidOrder(c *gin.Context) {
	cl := middleware.GetClaims(c)
	orderID := c.Param("id")

	_, err := h.DB.Exec(
		`UPDATE orders SET status='void' WHERE id = ? AND tenant_id = ? AND status = 'paid'`,
		orderID, cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	idInt := int64(0)
	fmt.Sscan(orderID, &idInt)
	order, _ := h.fetchOrder(idInt, cl.TenantID)
	c.JSON(http.StatusOK, order)
}

// GetOrders returns today's orders for the tenant (cashier sees own orders, admin sees all).
// GET /api/orders?cashier_only=true
func (h *Handler) GetOrders(c *gin.Context) {
	cl := middleware.GetClaims(c)
	cashierOnly := c.Query("cashier_only") == "true"

	query := `SELECT id, tenant_id, order_number, type, table_number, status,
	                 cashier_id, cashier_name, subtotal, discount_amount, discount_type,
	                 discount_reason, tax_amount, total, payment_method, cash_received,
	                 change_amount, notes, created_at, paid_at
	          FROM orders
	          WHERE tenant_id = ?
	            AND date(created_at) = date('now','localtime')`
	args := []any{cl.TenantID}

	if cashierOnly || cl.Role == "cashier" {
		query += " AND cashier_id = ?"
		args = append(args, cl.UserID)
	}
	query += " ORDER BY created_at DESC"

	rows, err := h.DB.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	orders := []models.Order{}
	for rows.Next() {
		o := scanOrder(rows)
		o.Items = h.fetchOrderItems(o.ID)
		orders = append(orders, o)
	}
	c.JSON(http.StatusOK, orders)
}

// GetOrder returns a single order by ID.
// GET /api/orders/:id
func (h *Handler) GetOrder(c *gin.Context) {
	cl := middleware.GetClaims(c)
	orderID := c.Param("id")

	idInt := int64(0)
	fmt.Sscan(orderID, &idInt)

	order, err := h.fetchOrder(idInt, cl.TenantID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
		return
	}
	c.JSON(http.StatusOK, order)
}

// ─── helpers ──────────────────────────────────────────────────────────────────

type rowScanner interface {
	Scan(dest ...any) error
}

func scanOrder(row rowScanner) models.Order {
	var o models.Order
	var paidAt *time.Time
	row.Scan(
		&o.ID, &o.TenantID, &o.OrderNumber, &o.Type, &o.TableNumber, &o.Status,
		&o.CashierID, &o.CashierName,
		&o.Subtotal, &o.DiscountAmount, &o.DiscountType, &o.DiscountReason,
		&o.TaxAmount, &o.Total,
		&o.PaymentMethod, &o.CashReceived, &o.ChangeAmount,
		&o.Notes, &o.CreatedAt, &paidAt,
	)
	o.PaidAt = paidAt
	return o
}

func (h *Handler) fetchOrder(id, tenantID int64) (models.Order, error) {
	row := h.DB.QueryRow(
		`SELECT id, tenant_id, order_number, type, table_number, status,
		        cashier_id, cashier_name, subtotal, discount_amount, discount_type,
		        discount_reason, tax_amount, total, payment_method, cash_received,
		        change_amount, notes, created_at, paid_at
		 FROM orders WHERE id = ? AND tenant_id = ?`, id, tenantID,
	)
	var o models.Order
	var paidAt *time.Time
	err := row.Scan(
		&o.ID, &o.TenantID, &o.OrderNumber, &o.Type, &o.TableNumber, &o.Status,
		&o.CashierID, &o.CashierName,
		&o.Subtotal, &o.DiscountAmount, &o.DiscountType, &o.DiscountReason,
		&o.TaxAmount, &o.Total,
		&o.PaymentMethod, &o.CashReceived, &o.ChangeAmount,
		&o.Notes, &o.CreatedAt, &paidAt,
	)
	if err != nil {
		return o, err
	}
	o.PaidAt = paidAt
	o.Items = h.fetchOrderItems(o.ID)
	return o, nil
}

func (h *Handler) fetchOrderItems(orderID int64) []models.OrderItem {
	rows, _ := h.DB.Query(
		`SELECT id, order_id, menu_item_id, name, price, quantity, note, subtotal
		 FROM order_items WHERE order_id = ?`, orderID,
	)
	if rows == nil {
		return []models.OrderItem{}
	}
	defer rows.Close()

	var items []models.OrderItem
	for rows.Next() {
		var it models.OrderItem
		rows.Scan(&it.ID, &it.OrderID, &it.MenuItemID, &it.Name, &it.Price, &it.Quantity, &it.Note, &it.Subtotal)
		items = append(items, it)
	}
	if items == nil {
		return []models.OrderItem{}
	}
	return items
}
