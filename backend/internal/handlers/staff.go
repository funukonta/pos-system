package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"

	"github.com/warung_lia/kasirku/internal/middleware"
	"github.com/warung_lia/kasirku/internal/models"
)

// GetStaff returns all staff for the tenant.
// GET /api/staff
func (h *Handler) GetStaff(c *gin.Context) {
	cl := middleware.GetClaims(c)

	rows, err := h.DB.Query(
		`SELECT id, tenant_id, name, username, role, active FROM users
		 WHERE tenant_id = ? AND role != 'super_admin'
		 ORDER BY name`,
		cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var staff []models.User
	for rows.Next() {
		var u models.User
		var active int
		rows.Scan(&u.ID, &u.TenantID, &u.Name, &u.Username, &u.Role, &active)
		u.Active = active == 1
		staff = append(staff, u)
	}
	if staff == nil {
		staff = []models.User{}
	}
	c.JSON(http.StatusOK, staff)
}

// CreateStaff adds a new staff account.
// POST /api/staff
func (h *Handler) CreateStaff(c *gin.Context) {
	cl := middleware.GetClaims(c)

	var req models.CreateStaffRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to hash password"})
		return
	}

	res, err := h.DB.Exec(
		`INSERT INTO users (tenant_id, name, username, password_hash, role)
		 VALUES (?, ?, ?, ?, ?)`,
		cl.TenantID, req.Name, req.Username, string(hash), req.Role,
	)
	if err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "username already taken"})
		return
	}

	id, _ := res.LastInsertId()
	c.JSON(http.StatusCreated, models.User{
		ID:       id,
		TenantID: cl.TenantID,
		Name:     req.Name,
		Username: req.Username,
		Role:     req.Role,
		Active:   true,
	})
}

// UpdateStaff updates a staff member's name or active status.
// PUT /api/staff/:id
func (h *Handler) UpdateStaff(c *gin.Context) {
	cl := middleware.GetClaims(c)
	staffID := c.Param("id")

	var req models.UpdateStaffRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Active != nil {
		activeInt := 0
		if *req.Active {
			activeInt = 1
		}
		h.DB.Exec(
			`UPDATE users SET active = ? WHERE id = ? AND tenant_id = ?`,
			activeInt, staffID, cl.TenantID,
		)
	}
	if req.Name != "" {
		h.DB.Exec(
			`UPDATE users SET name = ? WHERE id = ? AND tenant_id = ?`,
			req.Name, staffID, cl.TenantID,
		)
	}

	var u models.User
	var active int
	h.DB.QueryRow(
		`SELECT id, tenant_id, name, username, role, active FROM users WHERE id = ? AND tenant_id = ?`,
		staffID, cl.TenantID,
	).Scan(&u.ID, &u.TenantID, &u.Name, &u.Username, &u.Role, &active)
	u.Active = active == 1

	c.JSON(http.StatusOK, u)
}

// DeleteStaff removes a staff account.
// DELETE /api/staff/:id
func (h *Handler) DeleteStaff(c *gin.Context) {
	cl := middleware.GetClaims(c)
	staffID := c.Param("id")

	// Prevent deleting self
	selfID := cl.UserID
	if staffID == string(rune('0'+selfID)) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "cannot delete yourself"})
		return
	}

	_, err := h.DB.Exec(
		`DELETE FROM users WHERE id = ? AND tenant_id = ?`,
		staffID, cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}
