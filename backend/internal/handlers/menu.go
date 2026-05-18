package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/warung_lia/kasirku/internal/middleware"
	"github.com/warung_lia/kasirku/internal/models"
)

// GetCategories returns all menu categories for the tenant.
// GET /api/menu/categories
func (h *Handler) GetCategories(c *gin.Context) {
	cl := middleware.GetClaims(c)

	rows, err := h.DB.Query(
		`SELECT id, tenant_id, name, sort_order FROM categories
		 WHERE tenant_id = ? ORDER BY sort_order, name`,
		cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var cats []models.Category
	for rows.Next() {
		var cat models.Category
		rows.Scan(&cat.ID, &cat.TenantID, &cat.Name, &cat.SortOrder)
		cats = append(cats, cat)
	}
	if cats == nil {
		cats = []models.Category{}
	}
	c.JSON(http.StatusOK, cats)
}

// AddCategory creates a new category.
// POST /api/menu/categories
func (h *Handler) AddCategory(c *gin.Context) {
	cl := middleware.GetClaims(c)

	var req models.AddCategoryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name is required"})
		return
	}

	res, err := h.DB.Exec(
		`INSERT INTO categories (tenant_id, name, sort_order) VALUES (?, ?, (SELECT COALESCE(MAX(sort_order),0)+1 FROM categories WHERE tenant_id = ?))`,
		cl.TenantID, req.Name, cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	id, _ := res.LastInsertId()
	c.JSON(http.StatusCreated, models.Category{ID: id, TenantID: cl.TenantID, Name: req.Name})
}

// GetMenuItems returns all menu items for the tenant, joined with category name.
// GET /api/menu/items
func (h *Handler) GetMenuItems(c *gin.Context) {
	cl := middleware.GetClaims(c)

	rows, err := h.DB.Query(
		`SELECT m.id, m.tenant_id, m.category_id, COALESCE(cat.name,'') AS category_name,
		        m.name, m.description, m.price, m.image_url, m.available
		 FROM menu_items m
		 LEFT JOIN categories cat ON cat.id = m.category_id
		 WHERE m.tenant_id = ?
		 ORDER BY cat.sort_order, m.name`,
		cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var items []models.MenuItem
	for rows.Next() {
		var it models.MenuItem
		var avail int
		rows.Scan(&it.ID, &it.TenantID, &it.CategoryID, &it.CategoryName,
			&it.Name, &it.Description, &it.Price, &it.ImageURL, &avail)
		it.Available = avail == 1
		items = append(items, it)
	}
	if items == nil {
		items = []models.MenuItem{}
	}
	c.JSON(http.StatusOK, items)
}

// CreateMenuItem adds a new menu item.
// POST /api/menu/items
func (h *Handler) CreateMenuItem(c *gin.Context) {
	cl := middleware.GetClaims(c)

	var req models.CreateMenuItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	avail := 0
	if req.Available {
		avail = 1
	}

	res, err := h.DB.Exec(
		`INSERT INTO menu_items (tenant_id, category_id, name, description, price, image_url, available)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`,
		cl.TenantID, req.CategoryID, req.Name, req.Description, req.Price, req.ImageURL, avail,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	id, _ := res.LastInsertId()

	item := models.MenuItem{
		ID:          id,
		TenantID:    cl.TenantID,
		CategoryID:  req.CategoryID,
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		ImageURL:    req.ImageURL,
		Available:   req.Available,
	}
	// Fetch category name
	h.DB.QueryRow("SELECT name FROM categories WHERE id = ?", req.CategoryID).Scan(&item.CategoryName)

	c.JSON(http.StatusCreated, item)
}

// UpdateMenuItem edits an existing menu item.
// PUT /api/menu/items/:id
func (h *Handler) UpdateMenuItem(c *gin.Context) {
	cl := middleware.GetClaims(c)
	id := c.Param("id")

	var req models.CreateMenuItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	avail := 0
	if req.Available {
		avail = 1
	}

	_, err := h.DB.Exec(
		`UPDATE menu_items
		 SET category_id=?, name=?, description=?, price=?, image_url=?, available=?
		 WHERE id = ? AND tenant_id = ?`,
		req.CategoryID, req.Name, req.Description, req.Price, req.ImageURL, avail, id, cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var item models.MenuItem
	var availInt int
	h.DB.QueryRow(
		`SELECT m.id, m.tenant_id, m.category_id, COALESCE(cat.name,''),
		        m.name, m.description, m.price, m.image_url, m.available
		 FROM menu_items m LEFT JOIN categories cat ON cat.id = m.category_id
		 WHERE m.id = ?`, id,
	).Scan(&item.ID, &item.TenantID, &item.CategoryID, &item.CategoryName,
		&item.Name, &item.Description, &item.Price, &item.ImageURL, &availInt)
	item.Available = availInt == 1

	c.JSON(http.StatusOK, item)
}

// DeleteMenuItem removes a menu item.
// DELETE /api/menu/items/:id
func (h *Handler) DeleteMenuItem(c *gin.Context) {
	cl := middleware.GetClaims(c)
	id := c.Param("id")

	_, err := h.DB.Exec(
		`DELETE FROM menu_items WHERE id = ? AND tenant_id = ?`,
		id, cl.TenantID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}
