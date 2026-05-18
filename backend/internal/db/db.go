package db

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"golang.org/x/crypto/bcrypt"
	_ "modernc.org/sqlite"
)

func Connect(path string) (*sql.DB, error) {
	database, err := sql.Open("sqlite", path)
	if err != nil {
		return nil, fmt.Errorf("open sqlite: %w", err)
	}

	// SQLite tuning: WAL mode, foreign keys, busy timeout
	pragmas := []string{
		"PRAGMA journal_mode=WAL",
		"PRAGMA foreign_keys=ON",
		"PRAGMA busy_timeout=5000",
		"PRAGMA synchronous=NORMAL",
	}
	for _, p := range pragmas {
		if _, err := database.Exec(p); err != nil {
			return nil, fmt.Errorf("pragma %q: %w", p, err)
		}
	}

	// SQLite allows only one writer at a time; keep pool small
	database.SetMaxOpenConns(1)
	database.SetMaxIdleConns(1)
	database.SetConnMaxLifetime(time.Hour)

	if err := database.Ping(); err != nil {
		return nil, fmt.Errorf("ping: %w", err)
	}
	return database, nil
}

const schema = `
CREATE TABLE IF NOT EXISTS tenants (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT    NOT NULL,
    address         TEXT    NOT NULL DEFAULT '',
    tax_rate        REAL    NOT NULL DEFAULT 11.0,
    receipt_footer  TEXT    NOT NULL DEFAULT 'Terima kasih!',
    qris_image      TEXT    NOT NULL DEFAULT '',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id     INTEGER NOT NULL REFERENCES tenants(id),
    name          TEXT    NOT NULL,
    username      TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL CHECK(role IN ('super_admin','tenant_admin','cashier')),
    active        INTEGER NOT NULL DEFAULT 1,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id  INTEGER NOT NULL REFERENCES tenants(id),
    name       TEXT    NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS menu_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id    INTEGER NOT NULL REFERENCES tenants(id),
    category_id  INTEGER REFERENCES categories(id),
    name         TEXT    NOT NULL,
    description  TEXT    NOT NULL DEFAULT '',
    price        REAL    NOT NULL,
    image_url    TEXT    NOT NULL DEFAULT '',
    available    INTEGER NOT NULL DEFAULT 1,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    tenant_id       INTEGER NOT NULL REFERENCES tenants(id),
    order_number    TEXT    NOT NULL,
    type            TEXT    NOT NULL CHECK(type IN ('dine-in','takeaway')),
    table_number    TEXT    NOT NULL DEFAULT '',
    status          TEXT    NOT NULL DEFAULT 'pending'
                            CHECK(status IN ('pending','paid','void')),
    cashier_id      INTEGER NOT NULL REFERENCES users(id),
    cashier_name    TEXT    NOT NULL DEFAULT '',
    subtotal        REAL    NOT NULL DEFAULT 0,
    discount_amount REAL    NOT NULL DEFAULT 0,
    discount_type   TEXT    NOT NULL DEFAULT '',
    discount_reason TEXT    NOT NULL DEFAULT '',
    tax_amount      REAL    NOT NULL DEFAULT 0,
    total           REAL    NOT NULL DEFAULT 0,
    payment_method  TEXT    NOT NULL DEFAULT '',
    cash_received   REAL    NOT NULL DEFAULT 0,
    change_amount   REAL    NOT NULL DEFAULT 0,
    notes           TEXT    NOT NULL DEFAULT '',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    paid_at         DATETIME
);

CREATE TABLE IF NOT EXISTS order_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id INTEGER,
    name         TEXT    NOT NULL,
    price        REAL    NOT NULL,
    quantity     INTEGER NOT NULL,
    note         TEXT    NOT NULL DEFAULT '',
    subtotal     REAL    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_tenant_created  ON orders(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status          ON orders(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_menu_items_tenant      ON menu_items(tenant_id, category_id, available);
CREATE INDEX IF NOT EXISTS idx_order_items_order      ON order_items(order_id);
`

func Migrate(database *sql.DB) error {
	_, err := database.Exec(schema)
	return err
}

func Seed(database *sql.DB) error {
	var count int
	database.QueryRow("SELECT COUNT(*) FROM tenants").Scan(&count)
	if count > 0 {
		return nil // already seeded
	}

	log.Println("Seeding initial data...")

	res, err := database.Exec(
		`INSERT INTO tenants (name, address, tax_rate, receipt_footer)
		 VALUES (?, ?, ?, ?)`,
		"Warung Lia",
		"Jl. Kemang Raya No. 12, Jakarta Selatan",
		11.0,
		"Terima kasih! Come again 🙏",
	)
	if err != nil {
		return err
	}
	tenantID, _ := res.LastInsertId()

	adminHash, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	cashierHash, _ := bcrypt.GenerateFromPassword([]byte("cashier123"), bcrypt.DefaultCost)
	budiHash, _ := bcrypt.GenerateFromPassword([]byte("budi123"), bcrypt.DefaultCost)

	users := []struct {
		name, username, hash, role string
		active                     int
	}{
		{"Ahmad Fauzi", "admin", string(adminHash), "tenant_admin", 1},
		{"Ana Putri", "cashier", string(cashierHash), "cashier", 1},
		{"Budi Santoso", "budi", string(budiHash), "cashier", 0},
	}
	for _, u := range users {
		database.Exec(
			`INSERT INTO users (tenant_id, name, username, password_hash, role, active)
			 VALUES (?, ?, ?, ?, ?, ?)`,
			tenantID, u.name, u.username, u.hash, u.role, u.active,
		)
	}

	makananRes, _ := database.Exec(`INSERT INTO categories (tenant_id, name, sort_order) VALUES (?, ?, ?)`, tenantID, "Makanan", 1)
	minumanRes, _ := database.Exec(`INSERT INTO categories (tenant_id, name, sort_order) VALUES (?, ?, ?)`, tenantID, "Minuman", 2)
	snackRes, _ := database.Exec(`INSERT INTO categories (tenant_id, name, sort_order) VALUES (?, ?, ?)`, tenantID, "Snack", 3)

	makananID, _ := makananRes.LastInsertId()
	minumanID, _ := minumanRes.LastInsertId()
	snackID, _ := snackRes.LastInsertId()

	items := []struct {
		catID int64
		name  string
		price float64
		avail int
	}{
		{makananID, "Nasi Goreng", 25000, 1},
		{makananID, "Mie Ayam", 22000, 1},
		{makananID, "Soto Ayam", 20000, 1},
		{makananID, "Ayam Bakar", 35000, 1},
		{makananID, "Gado-Gado", 18000, 0},
		{makananID, "Nasi Putih", 5000, 1},
		{minumanID, "Es Teh Manis", 7000, 1},
		{minumanID, "Es Jeruk", 8000, 1},
		{minumanID, "Kopi Hitam", 10000, 1},
		{minumanID, "Jus Alpukat", 15000, 1},
		{minumanID, "Air Mineral", 5000, 1},
		{snackID, "Kerupuk", 5000, 1},
		{snackID, "Tempe Goreng", 8000, 1},
		{snackID, "Tahu Goreng", 8000, 1},
	}
	for _, it := range items {
		database.Exec(
			`INSERT INTO menu_items (tenant_id, category_id, name, price, available)
			 VALUES (?, ?, ?, ?, ?)`,
			tenantID, it.catID, it.name, it.price, it.avail,
		)
	}

	log.Println("Seed complete.")
	return nil
}
