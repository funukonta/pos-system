package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/warung_lia/kasirku/internal/middleware"
	"github.com/warung_lia/kasirku/internal/models"
)

// GetSettings returns the tenant's business settings.
// GET /api/settings
func (h *Handler) GetSettings(c *gin.Context) {
	cl := middleware.GetClaims(c)

	var s models.Tenant
	err := h.DB.QueryRow(
		`SELECT id, name, address, tax_rate, receipt_footer, qris_image
		 FROM tenants WHERE id = ?`,
		cl.TenantID,
	).Scan(&s.ID, &s.Name, &s.Address, &s.TaxRate, &s.ReceiptFooter, &s.QRISImage)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, s)
}

// UpdateSettings saves updated business settings.
// PUT /api/settings
func (h *Handler) UpdateSettings(c *gin.Context) {
	cl := middleware.GetClaims(c)

	var req models.UpdateSettingsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	_, err := h.DB.Exec(
		`UPDATE tenants
		 SET name=?, address=?, tax_rate=?, receipt_footer=?, qris_image=?
		 WHERE id=?`,
		req.Name, req.Address, req.TaxRate, req.ReceiptFooter, req.QRISImage,
		cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var s models.Tenant
	h.DB.QueryRow(
		`SELECT id, name, address, tax_rate, receipt_footer, qris_image FROM tenants WHERE id = ?`,
		cl.TenantID,
	).Scan(&s.ID, &s.Name, &s.Address, &s.TaxRate, &s.ReceiptFooter, &s.QRISImage)

	c.JSON(http.StatusOK, s)
}
