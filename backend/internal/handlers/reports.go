package handlers

import (
	"math"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/warung_lia/kasirku/internal/middleware"
	"github.com/warung_lia/kasirku/internal/models"
)

// GetDashboard returns today's KPI summary plus top items and recent orders.
// GET /api/reports/dashboard
func (h *Handler) GetDashboard(c *gin.Context) {
	cl := middleware.GetClaims(c)

	// Today's revenue and order count
	var revenue float64
	var orderCount int
	h.DB.QueryRow(
		`SELECT COALESCE(SUM(total),0), COUNT(*)
		 FROM orders
		 WHERE tenant_id = ? AND status = 'paid'
		   AND date(created_at,'localtime') = date('now','localtime')`,
		cl.TenantID,
	).Scan(&revenue, &orderCount)

	avgOrder := 0.0
	if orderCount > 0 {
		avgOrder = math.Round(revenue / float64(orderCount))
	}

	// Yesterday's revenue for comparison
	var yesterdayRevenue float64
	h.DB.QueryRow(
		`SELECT COALESCE(SUM(total),0)
		 FROM orders
		 WHERE tenant_id = ? AND status = 'paid'
		   AND date(created_at,'localtime') = date('now','-1 day','localtime')`,
		cl.TenantID,
	).Scan(&yesterdayRevenue)

	vsYesterday := 0.0
	if yesterdayRevenue > 0 {
		vsYesterday = math.Round((revenue-yesterdayRevenue)/yesterdayRevenue*100*10) / 10
	}

	// Top 5 selling items today
	rows, _ := h.DB.Query(
		`SELECT oi.name, SUM(oi.quantity) AS qty, SUM(oi.subtotal) AS revenue
		 FROM order_items oi
		 JOIN orders o ON o.id = oi.order_id
		 WHERE o.tenant_id = ? AND o.status = 'paid'
		   AND date(o.created_at,'localtime') = date('now','localtime')
		 GROUP BY oi.name
		 ORDER BY qty DESC
		 LIMIT 5`,
		cl.TenantID,
	)
	var topItems []models.TopItem
	if rows != nil {
		defer rows.Close()
		for rows.Next() {
			var ti models.TopItem
			rows.Scan(&ti.Name, &ti.Qty, &ti.Revenue)
			topItems = append(topItems, ti)
		}
	}
	if topItems == nil {
		topItems = []models.TopItem{}
	}

	// Last 10 orders (any status)
	oRows, _ := h.DB.Query(
		`SELECT id, tenant_id, order_number, type, table_number, status,
		        cashier_id, cashier_name, subtotal, discount_amount, discount_type,
		        discount_reason, tax_amount, total, payment_method, cash_received,
		        change_amount, notes, created_at, paid_at
		 FROM orders WHERE tenant_id = ?
		 ORDER BY created_at DESC LIMIT 10`,
		cl.TenantID,
	)
	var recentOrders []models.Order
	if oRows != nil {
		defer oRows.Close()
		for oRows.Next() {
			o := scanOrder(oRows)
			o.Items = h.fetchOrderItems(o.ID)
			recentOrders = append(recentOrders, o)
		}
	}
	if recentOrders == nil {
		recentOrders = []models.Order{}
	}

	c.JSON(http.StatusOK, models.DashboardData{
		Revenue:      revenue,
		OrderCount:   orderCount,
		AvgOrder:     avgOrder,
		VsYesterday:  vsYesterday,
		TopItems:     topItems,
		RecentOrders: recentOrders,
	})
}

// GetDailySummary returns per-day revenue summary for a date range.
// GET /api/reports/daily-summary?from=YYYY-MM-DD&to=YYYY-MM-DD
func (h *Handler) GetDailySummary(c *gin.Context) {
	cl := middleware.GetClaims(c)
	from := c.DefaultQuery("from", time.Now().AddDate(0, -1, 0).Format("2006-01-02"))
	to := c.DefaultQuery("to", time.Now().Format("2006-01-02"))

	rows, err := h.DB.Query(
		`SELECT date(created_at,'localtime') AS day,
		        COUNT(*) AS order_count,
		        COALESCE(SUM(total),0) AS revenue
		 FROM orders
		 WHERE tenant_id = ? AND status = 'paid'
		   AND date(created_at,'localtime') BETWEEN ? AND ?
		 GROUP BY day
		 ORDER BY day`,
		cl.TenantID, from, to,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var result []models.DailySummaryRow
	for rows.Next() {
		var r models.DailySummaryRow
		rows.Scan(&r.Date, &r.OrderCount, &r.Revenue)
		if r.OrderCount > 0 {
			r.AvgOrder = math.Round(r.Revenue / float64(r.OrderCount))
		}
		result = append(result, r)
	}
	if result == nil {
		result = []models.DailySummaryRow{}
	}
	c.JSON(http.StatusOK, result)
}

// GetShiftReport returns sales grouped by cashier for today.
// GET /api/reports/shift
func (h *Handler) GetShiftReport(c *gin.Context) {
	cl := middleware.GetClaims(c)

	rows, err := h.DB.Query(
		`SELECT cashier_name,
		        COUNT(CASE WHEN status='paid' THEN 1 END) AS order_count,
		        COALESCE(SUM(CASE WHEN status='paid' THEN total  ELSE 0 END),0) AS sales,
		        COALESCE(SUM(CASE WHEN status='paid' THEN discount_amount ELSE 0 END),0) AS discounts,
		        COUNT(CASE WHEN status='void' THEN 1 END) AS voids
		 FROM orders
		 WHERE tenant_id = ?
		   AND date(created_at,'localtime') = date('now','localtime')
		 GROUP BY cashier_id, cashier_name`,
		cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var result []models.ShiftRow
	for rows.Next() {
		var r models.ShiftRow
		rows.Scan(&r.CashierName, &r.OrderCount, &r.Sales, &r.Discounts, &r.Voids)
		result = append(result, r)
	}
	if result == nil {
		result = []models.ShiftRow{}
	}
	c.JSON(http.StatusOK, result)
}

// GetRevenueTrend returns weekly or monthly trend data.
// GET /api/reports/trend?period=weekly|monthly
func (h *Handler) GetRevenueTrend(c *gin.Context) {
	cl := middleware.GetClaims(c)
	period := c.DefaultQuery("period", "weekly")

	var query string
	if period == "monthly" {
		query = `SELECT strftime('%Y-W%W', created_at,'localtime') AS label,
		                COALESCE(SUM(total),0) AS revenue
		         FROM orders
		         WHERE tenant_id = ? AND status = 'paid'
		           AND created_at >= datetime('now','-28 days')
		         GROUP BY label ORDER BY label`
	} else {
		query = `SELECT date(created_at,'localtime') AS label,
		                COALESCE(SUM(total),0) AS revenue
		         FROM orders
		         WHERE tenant_id = ? AND status = 'paid'
		           AND created_at >= datetime('now','-7 days')
		         GROUP BY label ORDER BY label`
	}

	rows, err := h.DB.Query(query, cl.TenantID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var result []models.TrendPoint
	for rows.Next() {
		var tp models.TrendPoint
		rows.Scan(&tp.Label, &tp.Revenue)
		result = append(result, tp)
	}
	if result == nil {
		result = []models.TrendPoint{}
	}
	c.JSON(http.StatusOK, gin.H{"period": period, "data": result})
}

// GetPaymentBreakdown returns payment method totals for a date range.
// GET /api/reports/payment-breakdown?from=&to=
func (h *Handler) GetPaymentBreakdown(c *gin.Context) {
	cl := middleware.GetClaims(c)
	from := c.DefaultQuery("from", time.Now().Format("2006-01-02"))
	to := c.DefaultQuery("to", time.Now().Format("2006-01-02"))

	rows, err := h.DB.Query(
		`SELECT payment_method,
		        COUNT(*) AS cnt,
		        COALESCE(SUM(total),0) AS total
		 FROM orders
		 WHERE tenant_id = ? AND status = 'paid'
		   AND date(created_at,'localtime') BETWEEN ? AND ?
		 GROUP BY payment_method`,
		cl.TenantID, from, to,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	nameMap := map[string]string{
		"cash":     "Tunai",
		"qris":     "QRIS",
		"transfer": "Transfer",
		"card":     "Kartu",
	}

	var result []models.PaymentBreakdown
	for rows.Next() {
		var pb models.PaymentBreakdown
		rows.Scan(&pb.Method, &pb.Count, &pb.Total)
		pb.Name = nameMap[pb.Method]
		result = append(result, pb)
	}
	if result == nil {
		result = []models.PaymentBreakdown{}
	}
	c.JSON(http.StatusOK, result)
}

// GetBestSellers returns top items ranked by quantity sold.
// GET /api/reports/best-sellers?from=&to=
func (h *Handler) GetBestSellers(c *gin.Context) {
	cl := middleware.GetClaims(c)
	from := c.DefaultQuery("from", time.Now().AddDate(0, -1, 0).Format("2006-01-02"))
	to := c.DefaultQuery("to", time.Now().Format("2006-01-02"))

	rows, err := h.DB.Query(
		`SELECT oi.name,
		        SUM(oi.quantity) AS qty,
		        COALESCE(SUM(oi.subtotal),0) AS revenue
		 FROM order_items oi
		 JOIN orders o ON o.id = oi.order_id
		 WHERE o.tenant_id = ? AND o.status = 'paid'
		   AND date(o.created_at,'localtime') BETWEEN ? AND ?
		 GROUP BY oi.name
		 ORDER BY qty DESC
		 LIMIT 10`,
		cl.TenantID, from, to,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var result []models.BestSeller
	for rows.Next() {
		var bs models.BestSeller
		rows.Scan(&bs.Name, &bs.Qty, &bs.Revenue)
		result = append(result, bs)
	}
	if result == nil {
		result = []models.BestSeller{}
	}
	c.JSON(http.StatusOK, result)
}
