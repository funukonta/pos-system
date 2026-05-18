# KasirKu POS

Point-of-sale system for Indonesian F&B businesses. Built for single-tenant pilot deployment on CasaOS / Docker with SQLite embedded database. No external database server required.

---

## Stack

| Layer | Technology |
|---|---|
| Backend | Go 1.22 — REST API with Gin |
| Database | SQLite (WAL mode) via `modernc.org/sqlite` — pure Go, no CGO |
| Frontend | React 18 + Vite |
| Charts | Recharts |
| Auth | JWT (8-hour expiry, stored in memory — not localStorage) |
| Hosting | Docker / CasaOS — single exposed port |

---

## Features

### Cashier (`/pos`)
- Tablet-first two-panel layout (60% menu / 40% cart); bottom tabs on phone
- Menu grid with category filter and real-time search
- Cart with per-item notes, quantity controls, and discount (fixed or %)
- Payment methods: Cash (auto-change), QRIS (QR display), Transfer, Card
- On-screen receipt with print support
- Order history for current shift with receipt reprint
- Void unpaid orders

### Admin (`/admin`)
- **Dashboard** — today's revenue, order count, avg order, vs-yesterday delta, top sellers, recent orders
- **Reports** — Daily Summary, Shift Report, Revenue Trend (line chart), Payment Breakdown (donut chart), Best Sellers
- CSV export for all reports
- **Menu Management** — categories, items, price, availability toggle, image URL
- **Staff Management** — add/edit/deactivate cashier accounts
- **Settings** — business name, address, tax rate, receipt footer, QRIS image upload

### Role Matrix

| Role | POS | Menu Mgmt | Staff Mgmt | Reports | Settings |
|---|---|---|---|---|---|
| Tenant Admin | ✓ | ✓ | ✓ | ✓ | ✓ |
| Cashier | ✓ | ✗ | ✗ | Shift only | ✗ |

---

## Quick Start (Development)

### Prerequisites
- Go 1.22+
- Node.js 20+

### 1. Start the backend

```bash
cd backend
go mod tidy
go run .
# API running at http://localhost:8080
# SQLite database created at ./kasirku.db (auto-seeded on first run)
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
# UI running at http://localhost:5173
# Vite proxies /api/* → localhost:8080
```

### 3. Login

| Account | Username | Password | Role |
|---|---|---|---|
| Admin | `admin` | `admin123` | Tenant Admin |
| Kasir (active) | `cashier` | `cashier123` | Cashier |
| Kasir (inactive) | `budi` | `budi123` | Cashier |

---

## Production Deployment (Docker / CasaOS)

Only **one port** needs to be exposed externally. Nginx acts as the single entry point, reverse-proxying `/api/*` to the Go backend on the internal Docker network. The backend port is never exposed to the internet.

```
Internet
   │
   ▼ :3000
 nginx (frontend)
   ├── /* → React SPA
   └── /api/* → http://backend:8080 (internal Docker network)
                      │
                  Go backend
                      │
                  kasirku.db (Docker volume)
```

### Steps

```bash
# Clone / copy project to your server

# 1. Set a strong JWT secret
echo "JWT_SECRET=$(openssl rand -hex 32)" > .env

# 2. Build and start
docker compose up -d --build

# 3. App is live at http://<your-ip>:3000
```

### Change the exposed port

Edit `docker-compose.yml`:
```yaml
frontend:
  ports:
    - "80:80"   # or any port you want
```

### Data persistence

SQLite database is stored in a named Docker volume (`kasirku-data`). It survives container restarts and updates.

```bash
# Backup the database
docker run --rm -v kasirku-data:/data -v $(pwd):/backup alpine \
  cp /data/kasirku.db /backup/kasirku-backup.db

# View logs
docker compose logs -f backend
docker compose logs -f frontend
```

---

## API Reference

All endpoints are prefixed with `/api`.

### Auth
```
POST /api/auth/login        → { token, user }
```

### Menu (all authenticated roles)
```
GET  /api/menu/categories
GET  /api/menu/items
```

### Menu Management (admin only)
```
POST   /api/menu/categories
POST   /api/menu/items
PUT    /api/menu/items/:id
DELETE /api/menu/items/:id
```

### Orders
```
POST /api/orders              → create pending order
GET  /api/orders              → today's orders (cashier sees own, admin sees all)
GET  /api/orders/:id
POST /api/orders/:id/pay      → mark as paid
POST /api/orders/:id/void     → mark as void (admin only)
```

### Reports (admin only)
```
GET /api/reports/dashboard
GET /api/reports/daily-summary?from=YYYY-MM-DD&to=YYYY-MM-DD
GET /api/reports/shift
GET /api/reports/trend?period=weekly|monthly
GET /api/reports/payment-breakdown?from=&to=
GET /api/reports/best-sellers?from=&to=
```

### Staff (admin only)
```
GET    /api/staff
POST   /api/staff
PUT    /api/staff/:id
DELETE /api/staff/:id
```

### Settings
```
GET /api/settings             → all authenticated roles
PUT /api/settings             → admin only
```

---

## Project Structure

```
warung_lia/
├── docker-compose.yml
├── backend/
│   ├── main.go
│   ├── go.mod
│   ├── Dockerfile
│   └── internal/
│       ├── db/db.go             ← SQLite connect, schema, seed
│       ├── models/models.go     ← all structs
│       ├── middleware/auth.go   ← JWT middleware + RequireRole()
│       ├── handlers/            ← auth, menu, orders, reports, staff, settings
│       └── router/router.go     ← route registration
└── frontend/
    ├── vite.config.js           ← /api proxy to :8080
    ├── Dockerfile
    ├── nginx.conf               ← SPA + reverse proxy config
    └── src/
        ├── App.jsx              ← routes + ErrorBoundary
        ├── index.css            ← design system tokens (CSS variables)
        ├── utils/
        │   ├── api.js           ← fetch wrapper (JWT in memory)
        │   ├── currency.js      ← Rp XX.XXX formatter
        │   └── date.js          ← Indonesian date/time + greeting
        ├── contexts/            ← Auth, Cart, Toast
        ├── components/          ← Button, Input, Badge, Modal, Skeleton, EmptyState, AdminLayout
        └── pages/
            ├── LoginPage.jsx
            ├── POSPage.jsx
            ├── MenuPanel.jsx
            ├── CartPanel.jsx
            ├── PaymentModal.jsx
            ├── ReceiptModal.jsx
            ├── OrderHistoryPage.jsx
            └── admin/
                ├── DashboardPage.jsx
                ├── ReportsPage.jsx
                ├── MenuManagementPage.jsx
                ├── StaffPage.jsx
                └── SettingsPage.jsx
```

---

## Design System

All colors, typography, spacing, and shadows are defined as CSS custom properties in `src/index.css`. No hardcoded values anywhere in component files.

| Token | Value | Use |
|---|---|---|
| `--color-brand` | `#D97706` | Primary actions, active states |
| `--color-bg` | `#F9F7F4` | App background (warm off-white) |
| `--font-display` | Plus Jakarta Sans | Headings, KPI values |
| `--font-body` | DM Sans | All body text, labels |
| `--font-mono` | JetBrains Mono | Prices, order IDs, amounts |

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DB_PATH` | `./kasirku.db` | SQLite database file path |
| `JWT_SECRET` | `kasirku-dev-secret-...` | **Change in production** |
| `PORT` | `8080` | Backend HTTP port |
| `GIN_MODE` | `debug` | Set to `release` in production |
| `TZ` | `Asia/Jakarta` | Server timezone |

---

## Roadmap

### v1.1 (next)
- Hardware integrations: thermal printer (ESC/POS), barcode scanner
- Offline mode with local queue and sync on reconnect

### v2.0
- Hair salon vertical: appointments, service catalog, staff commission
- Multi-outlet support
- Migrate SQLite → PostgreSQL when multi-tenant scale requires it
