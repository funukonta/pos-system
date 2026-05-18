package models

import "time"

// ─── Core Entities ────────────────────────────────────────────────────────────

type Tenant struct {
	ID            int64   `json:"id"`
	Name          string  `json:"name"`
	Address       string  `json:"address"`
	TaxRate       float64 `json:"tax_rate"`
	ReceiptFooter string  `json:"receipt_footer"`
	QRISImage     string  `json:"qris_image"`
}

type User struct {
	ID       int64  `json:"id"`
	TenantID int64  `json:"tenant_id"`
	Name     string `json:"name"`
	Username string `json:"username"`
	Role     string `json:"role"`
	Active   bool   `json:"active"`
}

type Category struct {
	ID        int64  `json:"id"`
	TenantID  int64  `json:"tenant_id"`
	Name      string `json:"name"`
	SortOrder int    `json:"sort_order"`
}

type MenuItem struct {
	ID           int64   `json:"id"`
	TenantID     int64   `json:"tenant_id"`
	CategoryID   int64   `json:"category_id"`
	CategoryName string  `json:"category_name"`
	Name         string  `json:"name"`
	Description  string  `json:"description"`
	Price        float64 `json:"price"`
	ImageURL     string  `json:"image_url"`
	Available    bool    `json:"available"`
}

type OrderItem struct {
	ID         int64    `json:"id"`
	OrderID    int64    `json:"order_id"`
	MenuItemID *int64   `json:"menu_item_id"`
	Name       string   `json:"name"`
	Price      float64  `json:"price"`
	Quantity   int      `json:"quantity"`
	Note       string   `json:"note"`
	Subtotal   float64  `json:"subtotal"`
}

type Order struct {
	ID             int64       `json:"id"`
	TenantID       int64       `json:"tenant_id"`
	OrderNumber    string      `json:"order_number"`
	Type           string      `json:"type"`
	TableNumber    string      `json:"table_number"`
	Status         string      `json:"status"`
	CashierID      int64       `json:"cashier_id"`
	CashierName    string      `json:"cashier_name"`
	Items          []OrderItem `json:"items"`
	Subtotal       float64     `json:"subtotal"`
	DiscountAmount float64     `json:"discount_amount"`
	DiscountType   string      `json:"discount_type"`
	DiscountReason string      `json:"discount_reason"`
	TaxAmount      float64     `json:"tax_amount"`
	Total          float64     `json:"total"`
	PaymentMethod  string      `json:"payment_method"`
	CashReceived   float64     `json:"cash_received"`
	ChangeAmount   float64     `json:"change_amount"`
	Notes          string      `json:"notes"`
	CreatedAt      time.Time   `json:"created_at"`
	PaidAt         *time.Time  `json:"paid_at"`
}

// ─── Request / Response Bodies ────────────────────────────────────────────────

type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type CreateOrderRequest struct {
	Type           string            `json:"type"   binding:"required,oneof=dine-in takeaway"`
	TableNumber    string            `json:"table_number"`
	Notes          string            `json:"notes"`
	DiscountAmount float64           `json:"discount_amount"`
	DiscountType   string            `json:"discount_type"`
	DiscountReason string            `json:"discount_reason"`
	Items          []OrderItemInput  `json:"items"  binding:"required,min=1"`
}

type OrderItemInput struct {
	MenuItemID *int64  `json:"menu_item_id"`
	Name       string  `json:"name"     binding:"required"`
	Price      float64 `json:"price"    binding:"required,gt=0"`
	Quantity   int     `json:"quantity" binding:"required,min=1"`
	Note       string  `json:"note"`
}

type PayOrderRequest struct {
	PaymentMethod string  `json:"payment_method" binding:"required,oneof=cash qris transfer card"`
	CashReceived  float64 `json:"cash_received"`
}

type CreateMenuItemRequest struct {
	CategoryID  int64   `json:"category_id"  binding:"required"`
	Name        string  `json:"name"         binding:"required"`
	Description string  `json:"description"`
	Price       float64 `json:"price"        binding:"required,gt=0"`
	ImageURL    string  `json:"image_url"`
	Available   bool    `json:"available"`
}

type CreateStaffRequest struct {
	Name     string `json:"name"     binding:"required"`
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required,min=6"`
	Role     string `json:"role"     binding:"required,oneof=tenant_admin cashier"`
}

type UpdateStaffRequest struct {
	Name   string `json:"name"`
	Active *bool  `json:"active"`
}

type UpdateSettingsRequest struct {
	Name          string  `json:"name"`
	Address       string  `json:"address"`
	TaxRate       float64 `json:"tax_rate"`
	ReceiptFooter string  `json:"receipt_footer"`
	QRISImage     string  `json:"qris_image"`
}

// ─── Report Response Types ─────────────────────────────────────────────────────

type DashboardData struct {
	Revenue         float64         `json:"revenue"`
	OrderCount      int             `json:"order_count"`
	AvgOrder        float64         `json:"avg_order"`
	VsYesterday     float64         `json:"vs_yesterday"`
	TopItems        []TopItem       `json:"top_items"`
	RecentOrders    []Order         `json:"recent_orders"`
}

type TopItem struct {
	Name    string  `json:"name"`
	Qty     int     `json:"qty"`
	Revenue float64 `json:"revenue"`
}

type DailySummaryRow struct {
	Date       string  `json:"date"`
	Revenue    float64 `json:"revenue"`
	OrderCount int     `json:"order_count"`
	AvgOrder   float64 `json:"avg_order"`
}

type ShiftRow struct {
	CashierName string  `json:"cashier_name"`
	OrderCount  int     `json:"order_count"`
	Sales       float64 `json:"sales"`
	Discounts   float64 `json:"discounts"`
	Voids       int     `json:"voids"`
}

type TrendPoint struct {
	Label   string  `json:"label"`
	Revenue float64 `json:"revenue"`
}

type PaymentBreakdown struct {
	Method string  `json:"method"`
	Name   string  `json:"name"`
	Count  int     `json:"count"`
	Total  float64 `json:"total"`
}

type BestSeller struct {
	Name    string  `json:"name"`
	Qty     int     `json:"qty"`
	Revenue float64 `json:"revenue"`
}

type AddCategoryRequest struct {
	Name string `json:"name" binding:"required"`
}
