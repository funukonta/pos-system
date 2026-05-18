package router

import (
	"database/sql"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"github.com/warung_lia/kasirku/internal/handlers"
	"github.com/warung_lia/kasirku/internal/middleware"
)

// New builds and returns the configured Gin engine.
func New(db *sql.DB) *gin.Engine {
	r := gin.Default()

	// CORS — allow all origins in pilot; tighten in production
	r.Use(cors.New(cors.Config{
		AllowAllOrigins:  true,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: false,
	}))

	h := &handlers.Handler{DB: db}

	api := r.Group("/api")

	// ── Public ───────────────────────────────────────────────────────────────
	api.POST("/auth/login", h.Login)

	// ── Authenticated ────────────────────────────────────────────────────────
	auth := api.Group("", middleware.Auth())

	// Menu (read — all roles)
	auth.GET("/menu/categories", h.GetCategories)
	auth.GET("/menu/items", h.GetMenuItems)

	// Menu (write — admin only)
	admin := auth.Group("", middleware.RequireRole("tenant_admin", "super_admin"))
	admin.POST("/menu/categories", h.AddCategory)
	admin.POST("/menu/items", h.CreateMenuItem)
	admin.PUT("/menu/items/:id", h.UpdateMenuItem)
	admin.DELETE("/menu/items/:id", h.DeleteMenuItem)

	// Orders (cashier + admin)
	auth.POST("/orders", h.CreateOrder)
	auth.GET("/orders", h.GetOrders)
	auth.GET("/orders/:id", h.GetOrder)
	auth.POST("/orders/:id/pay", h.PayOrder)

	// Void (admin only)
	admin.POST("/orders/:id/void", h.VoidOrder)

	// Reports (admin only)
	admin.GET("/reports/dashboard", h.GetDashboard)
	admin.GET("/reports/daily-summary", h.GetDailySummary)
	admin.GET("/reports/shift", h.GetShiftReport)
	admin.GET("/reports/trend", h.GetRevenueTrend)
	admin.GET("/reports/payment-breakdown", h.GetPaymentBreakdown)
	admin.GET("/reports/best-sellers", h.GetBestSellers)

	// Cashier can see dashboard
	auth.GET("/reports/dashboard-cashier", h.GetDashboard)

	// Staff management (admin only)
	admin.GET("/staff", h.GetStaff)
	admin.POST("/staff", h.CreateStaff)
	admin.PUT("/staff/:id", h.UpdateStaff)
	admin.DELETE("/staff/:id", h.DeleteStaff)

	// Settings — GET is accessible by all, PUT is admin only
	auth.GET("/settings", h.GetSettings)
	admin.PUT("/settings", h.UpdateSettings)

	return r
}
