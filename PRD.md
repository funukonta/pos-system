# KasirKu POS — Product Requirements Document

**Version:** 1.0 (F&B Pilot)
**Date:** May 2026
**Author:** —
**Status:** Draft

---

## 1. Overview

### 1.1 Purpose

This document defines the product requirements for KasirKu POS — a multi-tenant point-of-sale platform designed to serve different business verticals. Version 1.0 targets a single F&B business (restaurant or cafe) as a pilot to validate core functionality before expanding to additional verticals such as hair salons.

### 1.2 Problem Statement

Small F&B businesses in Indonesia often rely on manual order-taking, cash-only transactions, and end-of-day manual reconciliation. This leads to:

- Revenue leakage from untracked orders or discounts
- Poor visibility into daily and monthly performance
- Inconsistent service when multiple cashiers handle transactions
- No historical data to make menu or pricing decisions

### 1.3 Goals

- Digitize the full checkout flow for a restaurant or cafe
- Provide real-time and historical sales reporting
- Enforce role-based access so only authorized staff can perform sensitive actions
- Build a multi-tenant foundation that scales cleanly to new business types

### 1.4 Non-Goals (v1.0)

- Online ordering or delivery integration
- Inventory / stock tracking
- Customer loyalty or membership programs
- Hair salon-specific features (appointments, services, staff commissions)
- Hardware integrations (thermal printer, barcode scanner, cash drawer) — deferred to v1.1
- Kitchen Display System (KDS) — not needed for pilot

---

## 2. Target Users

### 2.1 Tenant Admin / Restaurant Owner

- Needs to see daily revenue without manually counting receipts
- Wants to control what cashiers can and cannot do
- May not be on-site and needs remote access to reports

### 2.2 Cashier

- Processes 30–150 orders per day
- Uses a tablet as primary device; phone as fallback
- Needs a touch-friendly interface optimized for tablet screen size
- Should not be able to modify pricing or view historical reports

---

## 3. System Architecture

### 3.1 Multi-Tenant Design

The platform must isolate data per tenant (business). A single deployment serves multiple businesses. Each tenant has their own:

- Menu / product catalog
- Staff accounts and roles
- Transaction history and reports
- Settings (business name, currency, tax rate)

### 3.2 Tech Stack Considerations

| Layer | Recommendation |
|---|---|
| Backend | Go (REST API) |
| Database | SQLite (pilot) — migrate to PostgreSQL when scaling multi-tenant |
| Frontend | Web-based (React), **tablet-first responsive**, works on phone too |
| Auth | JWT with role claims, 8-hour expiry |
| Hosting | CasaOS + Docker on STB — SQLite runs embedded, no separate DB container needed |

---

## 4. Core Features

### 4.1 Checkout & Order Management

| Feature | Description | Priority |
|---|---|---|
| Menu Display | Grid/list of items with name, price, and category filter | Must Have |
| Add to Cart | Tap items to add; adjust quantity or remove | Must Have |
| Order Type Flag | Mark order as Dine-in (default) or Takeaway per order | Must Have |
| Order Notes | Per-item or per-order notes (e.g. no spice) | Should Have |
| Discount | Fixed or percentage discount with reason code | Should Have |
| Payment | Cash or digital; calculate change for cash | Must Have |
| Receipt | On-screen receipt with order ID, items, total, payment method, order type | Must Have |
| Order History | Cashier can view and reprint receipts from current shift | Must Have |
| Void / Cancel | Cashier voids unpaid; admin voids paid orders | Must Have |
| Table Number | Assign a table number for dine-in orders | Should Have |
| Split Bill | Split one order across multiple payment methods | Nice to Have |

### 4.2 Payment Methods

| Method | Flow |
|---|---|
| Cash | Auto-calculate change |
| QRIS | Static QR image displayed on screen; customer scans and manually inputs the amount on their banking app. Cashier confirms payment received before completing the order. |
| Bank Transfer | Manual confirm by cashier |
| Card | Manual confirm — no terminal integration in v1.0 |

---

## 5. User Roles & Permissions

### 5.1 Role Matrix

| Role | Checkout | Menu Mgmt | Staff Mgmt | Reports | Settings |
|---|---|---|---|---|---|
| Super Admin | ✓ | ✓ | ✓ | ✓ | ✓ |
| Tenant Admin | ✓ | ✓ | ✓ | ✓ | ✓ |
| Cashier | ✓ | ✗ | ✗ | Shift only | ✗ |

### 5.2 Permission Details

**Super Admin**
- Create and manage tenants
- Access all tenant data for support purposes
- Manage platform-level settings and billing (future)

**Tenant Admin**
- Add, edit, deactivate staff accounts
- Create and manage menu (categories, items, prices, availability)
- Apply or remove discounts and promotions
- View all reports for their outlet
- Configure business settings (name, tax rate, receipt footer)

**Cashier**
- Access POS checkout screen only
- Process new orders and payments
- Apply pre-approved discounts
- View and reprint receipts from the current shift
- Cannot access: reports, menu settings, or other staff accounts

---

## 6. Reporting & Analytics

### 6.1 Available Reports

| Report | Contents | Access |
|---|---|---|
| Daily Sales Summary | Revenue, order count, top-selling items | Admin, Cashier |
| Shift Report | Sales per cashier shift, discounts, voids | Admin, Cashier |
| Revenue Trend | Weekly/monthly sales comparison | Admin only |
| Payment Method Breakdown | Cash vs digital split | Admin only |
| Best Sellers | Top items by quantity and revenue | Admin only |

### 6.2 Report Requirements

- All reports filterable by date range
- CSV export for basic reports
- Dashboard shows today's revenue, order count, and top 5 items at a glance
- Reports reflect real-time data — no more than 5-minute lag

### 6.3 Dashboard KPIs

- Total revenue today
- Number of orders today
- Average order value
- Top 3 selling items
- Revenue vs. same day last week

---

## 7. Multi-Tenant Expansion Plan

### Phase 1 — F&B Pilot

- Single restaurant or cafe tenant
- Full checkout, payment, and reporting flow
- 2 roles: Tenant Admin and Cashier
- **Success criteria:** pilot business runs daily operations fully through the app with no manual fallback

### Phase 2 — Hair Salon Vertical

After a successful F&B pilot, additional features needed:

- Appointment / booking management
- Service catalog (not menu-based)
- Staff assignment per service (e.g. stylist per haircut)
- Commission tracking per staff member
- Customer profiles with visit history

> The multi-tenant architecture built in Phase 1 means adding a new vertical is a matter of adding new entity types and UI flows — not rebuilding auth, payment, or reporting layers.

---

## 8. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Performance | Checkout screen loads in under 2 seconds on mid-range Android tablet/phone |
| Responsive | Tablet-first layout; fully functional on phone screen as fallback |
| Uptime | 99.5% availability during business hours (7am–11pm) |
| Offline | Clear error shown if connection is lost — no silent failure |
| Security | Role-based access enforced server-side; tokens expire after 8 hours |
| Data Retention | Transaction history retained for minimum 1 year |

---

## 9. Resolved Decisions

| Question | Decision |
|---|---|
| Cashier device | Tablet (primary), phone (fallback) — web app, tablet-first layout |
| Kitchen Display System | Not needed for pilot |
| QRIS integration | Static QR image owned by the business; customer manually inputs amount on their app; cashier confirms manually |
| Order types | Dine-in (default) and Takeaway — flagged per order |
| Kitchen staff role | Removed from v1.0 scope |

---

## 10. Success Metrics

The F&B pilot is considered successful if, within 30 days of go-live:

- 100% of daily transactions are recorded in the system (no manual fallback)
- Tenant admin can pull a correct daily revenue report without external help
- Zero unauthorized access incidents (role enforcement holds)
- Cashier onboarding takes less than 30 minutes
- System uptime during business hours meets or exceeds 99%

---

*— End of Document —*
