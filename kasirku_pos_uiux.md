# KasirKu POS — UI/UX Specification

**Version:** 1.0 (F&B Pilot)
**Companion to:** `KasirKu_POS_PRD_v1.0.md`
**Intended reader:** Frontend agent / frontend developer
**Date:** May 2026

---

## 0. How to Use This Document

This document is the single source of truth for building the KasirKu POS frontend. Before generating any screen or component:

1. Read **Section 1** (Design System) fully — all components must use these tokens.
2. Identify which **screen** you're building from **Section 2** (Screen Inventory).
3. Follow the **layout and flow** for that screen in **Section 3** (Screen Specs).
4. Apply the **interaction rules** from **Section 4** (Interaction Patterns).
5. Handle **empty and error states** from **Section 5**.

Do not invent design tokens, colors, or spacing values outside of what is defined here.

---

## 1. Design System

### 1.1 Guiding Aesthetic

**Utilitarian warmth.** The POS is a work tool used under pressure — speed and clarity come first. But it serves Indonesian F&B businesses, so the feel should be warm and approachable, not cold enterprise software. Think: clean structure with earthy amber accents, generous touch targets, and zero visual clutter on the checkout screen.

**One rule above all: the cashier must never be confused about what to tap next.**

---

### 1.2 Color Tokens

```css
/* Primary */
--color-brand:        #D97706;   /* Amber 600 — primary actions, active states */
--color-brand-light:  #FEF3C7;   /* Amber 50 — selected item backgrounds */
--color-brand-dark:   #92400E;   /* Amber 800 — hover on primary buttons */

/* Neutrals */
--color-bg:           #F9F7F4;   /* Warm off-white — app background */
--color-surface:      #FFFFFF;   /* Cards, modals, panels */
--color-border:       #E5E0D8;   /* Dividers, input borders */
--color-muted:        #9C8F7E;   /* Placeholder text, secondary labels */
--color-text:         #1C1917;   /* Primary text */
--color-text-sub:     #57534E;   /* Secondary text, descriptions */

/* Semantic */
--color-success:      #16A34A;   /* Confirmed payment, success states */
--color-success-bg:   #DCFCE7;
--color-danger:       #DC2626;   /* Void, cancel, destructive actions */
--color-danger-bg:    #FEE2E2;
--color-warning:      #D97706;   /* Same as brand — use sparingly for alerts */
--color-info:         #0284C7;   /* Informational badges */
--color-info-bg:      #E0F2FE;

/* Overlays */
--color-overlay:      rgba(28, 25, 23, 0.5);  /* Modal backdrops */
--color-skeleton:     #EDE8E3;                /* Loading placeholders */
```

---

### 1.3 Typography

```css
/* Font stack */
--font-display: 'Plus Jakarta Sans', sans-serif;  /* Headings, prices, KPIs */
--font-body:    'DM Sans', sans-serif;            /* Body, labels, inputs */
--font-mono:    'JetBrains Mono', monospace;      /* Order IDs, amounts */

/* Scale */
--text-xs:   11px;
--text-sm:   13px;
--text-base: 15px;
--text-md:   17px;
--text-lg:   20px;
--text-xl:   24px;
--text-2xl:  30px;
--text-3xl:  38px;

/* Weights */
--weight-regular: 400;
--weight-medium:  500;
--weight-semibold: 600;
--weight-bold:    700;
```

**Usage rules:**
- Prices and totals: `--font-mono`, `--weight-bold`
- Order IDs and codes: `--font-mono`, `--weight-medium`
- Button labels: `--font-body`, `--weight-semibold`
- Section headings: `--font-display`, `--weight-bold`
- All other text: `--font-body`

---

### 1.4 Spacing Scale

```css
--space-1:   4px;
--space-2:   8px;
--space-3:   12px;
--space-4:   16px;
--space-5:   20px;
--space-6:   24px;
--space-8:   32px;
--space-10:  40px;
--space-12:  48px;
--space-16:  64px;
```

---

### 1.5 Border Radius

```css
--radius-sm:   6px;   /* Badges, tags */
--radius-md:   10px;  /* Inputs, small cards */
--radius-lg:   14px;  /* Menu item cards */
--radius-xl:   20px;  /* Modals, large panels */
--radius-full: 9999px; /* Pills, icon buttons */
```

---

### 1.6 Shadows

```css
--shadow-sm:  0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
--shadow-md:  0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);
--shadow-lg:  0 10px 30px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.06);
--shadow-modal: 0 20px 60px rgba(0,0,0,0.18);
```

---

### 1.7 Touch Targets

All tappable elements must meet minimum touch target sizes:

| Element | Min Size |
|---|---|
| Menu item card | 120px × 120px (tablet), 80px × 80px (phone) |
| Primary button | 52px height |
| Secondary button | 44px height |
| Icon button | 44px × 44px |
| Cart item row | 56px height |
| Tab / filter chip | 40px height |

---

### 1.8 Breakpoints

```css
--bp-phone:  390px;   /* iPhone 14 / mid-range Android */
--bp-tablet: 768px;   /* iPad mini and above — PRIMARY target */
--bp-desktop: 1024px; /* Admin dashboard on laptop/browser */
```

**Tablet is the primary target for the cashier POS.** Phone layout is a fallback. Admin dashboard can assume tablet or desktop.

---

### 1.9 Core Components

#### Button

```
Variant: primary
  bg: --color-brand
  text: white
  hover: --color-brand-dark
  height: 52px
  radius: --radius-md
  font: --font-body, --weight-semibold, --text-md

Variant: secondary
  bg: --color-surface
  border: 1.5px solid --color-border
  text: --color-text
  hover: bg --color-bg
  height: 44px

Variant: danger
  bg: --color-danger-bg
  text: --color-danger
  hover: bg #FECACA
  height: 44px

Variant: ghost
  bg: transparent
  text: --color-text-sub
  hover: bg --color-bg

States: default | hover | active (scale 0.97) | disabled (opacity 0.4) | loading (spinner replaces label)
```

#### Input

```
height: 48px
border: 1.5px solid --color-border
radius: --radius-md
focus border: --color-brand
font: --font-body, --text-base
padding: 0 --space-4
background: --color-surface

Label: above input, --text-sm, --weight-medium, --color-text-sub
Error: below input, --text-sm, --color-danger
```

#### Badge / Tag

```
Dine-in:  bg --color-info-bg,   text --color-info,    label "Dine-in"
Takeaway: bg #FEF9C3,            text #854D0E,          label "Takeaway"
Paid:     bg --color-success-bg, text --color-success,  label "Paid"
Void:     bg --color-danger-bg,  text --color-danger,   label "Void"
Pending:  bg --color-skeleton,   text --color-muted,    label "Pending"

height: 24px
padding: 0 --space-2
radius: --radius-sm
font: --text-xs, --weight-semibold
```

#### Modal

```
backdrop: --color-overlay, blur(2px)
container: --color-surface, --radius-xl, --shadow-modal
max-width: 480px (payment), 560px (receipt), 400px (confirm)
padding: --space-8
animation: fade-in + slide-up, 180ms ease-out
```

---

## 2. Screen Inventory

| # | Screen | Role | Route |
|---|---|---|---|
| 1 | Login | All | `/login` |
| 2 | POS Checkout | Cashier | `/pos` |
| 3 | Payment Modal | Cashier | (modal on `/pos`) |
| 4 | Receipt Modal | Cashier | (modal on `/pos`) |
| 5 | Order History | Cashier | `/pos/history` |
| 6 | Admin Dashboard | Admin | `/admin` |
| 7 | Reports | Admin | `/admin/reports` |
| 8 | Menu Management | Admin | `/admin/menu` |
| 9 | Staff Management | Admin | `/admin/staff` |
| 10 | Settings | Admin | `/admin/settings` |

---

## 3. Screen Specifications

---

### Screen 1 — Login

**Purpose:** Authenticate cashier or admin. No public access.

**Layout:**
```
Full screen centered card (max-width 400px)
  Logo + app name (top)
  "Welcome back" heading
  Username input
  Password input
  "Login" primary button (full width)
  No sign-up link (accounts created by admin only)
```

**Behavior:**
- On submit: show loading spinner on button, disable inputs
- On error: show inline error below password field — `"Username or password is incorrect"`
- On success: redirect based on role
  - Cashier → `/pos`
  - Admin → `/admin`
- JWT stored in memory (not localStorage) — see PRD security note

---

### Screen 2 — POS Checkout

**Purpose:** Core cashier screen. Process orders start to finish.

**This is the most critical screen. Optimize every pixel for speed.**

#### Tablet Layout (primary)

```
┌─────────────────────────────────────────────────────┐
│ Header: [Logo] [Business Name]    [Cashier: Ana ▾]  │
├──────────────────────────┬──────────────────────────┤
│                          │                          │
│   LEFT PANEL (60%)       │   RIGHT PANEL (40%)      │
│   Menu                   │   Cart                   │
│                          │                          │
│  [Category tabs row]     │  Order #0042             │
│                          │  [Dine-in ▾] [Table: 3]  │
│  [Search bar]            │  ─────────────────────   │
│                          │  Nasi Goreng       ×1    │
│  ┌────┐ ┌────┐ ┌────┐   │    + note           Rp25k │
│  │    │ │    │ │    │   │  Es Teh Manis      ×2    │
│  │item│ │item│ │item│   │                    Rp14k  │
│  └────┘ └────┘ └────┘   │  ─────────────────────   │
│  ┌────┐ ┌────┐ ┌────┐   │  Subtotal          Rp39k │
│  │    │ │    │ │    │   │  Discount          -Rp0  │
│  │item│ │item│ │item│   │  Tax (11%)         Rp4.3k│
│  └────┘ └────┘ └────┘   │  ─────────────────────   │
│                          │  TOTAL             Rp43k │
│                          │                          │
│                          │  [Discard] [Pay Now →]   │
└──────────────────────────┴──────────────────────────┘
```

#### Phone Layout (fallback)

Bottom tab navigation: **Menu** | **Cart (badge)**

- Menu tab: full-width scrollable grid (2 columns)
- Cart tab: full cart view with Pay Now button pinned to bottom

#### Menu Panel Details

**Category tabs:**
- Horizontal scrollable row
- Active tab: `--color-brand` underline + text, `--weight-semibold`
- Inactive: `--color-text-sub`
- First tab always: "All"
- Additional tabs: per menu category from API

**Menu item card:**
```
┌────────────────┐
│  [Item Image]  │  ← 80px tall image or placeholder icon
│                │
│  Nasi Goreng   │  ← --text-base, --weight-semibold
│  Rp 25.000     │  ← --font-mono, --color-brand, --weight-bold
│                │
│  [Unavailable] │  ← gray overlay + badge if item not available
└────────────────┘
```
- Tap → add 1 to cart, brief scale animation (1.0 → 1.08 → 1.0, 150ms)
- If already in cart: show quantity badge (amber circle, top-right corner)
- Unavailable items: rendered but grayed out, tap does nothing

**Search bar:**
- Filters menu grid in real-time (client-side, no API call)
- Clear button (×) appears when text is entered

#### Cart Panel Details

**Order header:**
- Order number: auto-assigned, shown as `#XXXX`
- Order type toggle: `[Dine-in ▾]` dropdown → options: Dine-in, Takeaway
  - Dine-in selected: show Table Number input field (numeric, optional)
  - Takeaway selected: hide table field
- Order type badge updates on receipt

**Cart item row:**
```
[Item name]              [−] [qty] [+]    [Rp price]
[+ Add note...]                           [🗑]
```
- Quantity −/+ buttons: 44px touch targets
- Minus at qty=1: removes item (no confirm needed)
- "Add note..." expands an inline text input (single line)
- Delete icon: removes item immediately

**Cart footer:**
```
Subtotal      Rp XX.XXX
Discount      − Rp XX.XXX   [+ Add discount]
Tax (11%)     Rp XX.XXX
─────────────────────────
TOTAL         Rp XX.XXX     ← large, --font-mono, --text-2xl
```

**Buttons:**
- **Discard** (secondary, left): shows confirm dialog → "Discard this order?" [Cancel] [Discard]
- **Pay Now →** (primary, right, full remaining width): opens Payment Modal
- Pay Now disabled if cart is empty

---

### Screen 3 — Payment Modal

**Purpose:** Select payment method and confirm transaction.

**Layout:**
```
┌──────────────────────────────────────┐
│  Payment                          ✕  │
│                                      │
│  Total: Rp 43.300                    │
│                                      │
│  Payment Method                      │
│  ┌──────────┐ ┌──────────┐          │
│  │  💵 Cash  │ │ 📱 QRIS  │          │
│  └──────────┘ └──────────┘          │
│  ┌──────────┐ ┌──────────┐          │
│  │ 🏦 Transfer│ │ 💳 Card  │         │
│  └──────────┘ └──────────┘          │
│                                      │
│  ── If Cash selected ──              │
│  Cash received    [Rp ________ ]     │
│  Change           Rp 6.700           │
│                                      │
│  ── If QRIS selected ──              │
│  [QR Code Image — large, centered]   │
│  "Customer scans and enters amount   │
│   manually in their banking app"     │
│  [✓ Payment Received]  ← confirm btn │
│                                      │
│  ── If Transfer / Card selected ──   │
│  "Confirm when payment is received"  │
│  [✓ Payment Received]                │
│                                      │
│              [Confirm Payment →]     │
└──────────────────────────────────────┘
```

**Behavior:**
- Default: no method selected, Confirm button disabled
- Cash: Confirm enabled only when cash received ≥ total
- QRIS: Show static QR image (uploaded by admin in Settings); Confirm enabled after cashier taps "Payment Received"
- Transfer / Card: Confirm enabled after cashier taps "Payment Received"
- On confirm: mark order as paid → close modal → open Receipt Modal

---

### Screen 4 — Receipt Modal

**Purpose:** Show on-screen receipt after successful payment. Allow reprint.

**Layout:**
```
┌──────────────────────────────────────┐
│               ✓ Paid                 │  ← green icon + text
│                                      │
│          [Business Name]             │
│          [Business Address]          │
│          ─────────────────           │
│  Order #0042          12 May 2026    │
│  Cashier: Ana         19:23          │
│  Type: Dine-in        Table: 3       │
│  ─────────────────────────────────   │
│  Nasi Goreng               Rp 25.000 │
│    no spice                          │
│  Es Teh Manis ×2          Rp 14.000  │
│  ─────────────────────────────────   │
│  Subtotal                 Rp 39.000  │
│  Tax (11%)                Rp  4.290  │
│  ─────────────────────────────────   │
│  TOTAL                    Rp 43.290  │
│  Cash                     Rp 50.000  │
│  Change                   Rp  6.710  │
│  ─────────────────────────────────   │
│         Thank you! Terima kasih      │
│                                      │
│    [Print Receipt]   [New Order →]   │
└──────────────────────────────────────┘
```

- Font for amounts: `--font-mono`
- "New Order →" clears cart and closes modal, ready for next customer
- "Print Receipt": placeholder action in v1.0 (print to browser print dialog)

---

### Screen 5 — Order History

**Purpose:** Cashier views and reprints receipts from current shift.

**Layout:**
```
Header: "Today's Orders"   [← Back to POS]

Filter: [All] [Paid] [Void]          Search: [Order # or item]

┌─────────────────────────────────────────────┐
│ #0042  Dine-in · Table 3   Rp 43.290  Paid  │
│ 19:23  Ana · Cash                   [View]  │
├─────────────────────────────────────────────┤
│ #0041  Takeaway            Rp 18.000  Paid  │
│ 19:05  Ana · QRIS                   [View]  │
└─────────────────────────────────────────────┘
```

- Tapping [View] opens the Receipt Modal in read-only mode with a "Reprint" button
- Only shows orders from current cashier's active shift
- No date filter (shift-scoped only for cashier)

---

### Screen 6 — Admin Dashboard

**Purpose:** Landing page for admin after login. Quick KPI overview.

**Layout (tablet/desktop):**
```
Sidebar (left, 220px):
  [Logo]
  Dashboard
  Reports
  Menu
  Staff
  Settings
  ──────────
  [Logout]

Main content:
  "Good morning, [Name] ☀️"   Today: 18 May 2026

  KPI Cards row (4 cards):
  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
  │ Revenue      │ │ Orders       │ │ Avg Order    │ │ vs Yesterday │
  │ Rp 1.2jt     │ │ 47           │ │ Rp 25.500    │ │ ↑ +12%       │
  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘

  Top Selling Items (today):
  1. Nasi Goreng        34 orders    Rp 850.000
  2. Es Teh Manis       61 orders    Rp 427.000
  3. Mie Ayam           22 orders    Rp 550.000

  Recent Orders (last 10):
  [same format as Order History table]
```

**KPI card anatomy:**
```
┌──────────────────────┐
│ 📊 Revenue Today     │  ← icon + label, --text-sm, --color-muted
│                      │
│ Rp 1.245.000         │  ← --font-mono, --text-2xl, --weight-bold
│ ↑ +8% vs yesterday   │  ← --text-sm, --color-success (green if up, red if down)
└──────────────────────┘
```

---

### Screen 7 — Reports

**Purpose:** Admin views filtered reports and exports data.

**Layout:**
```
Page title: "Reports"

Tab row: [Daily Summary] [Shift Report] [Revenue Trend] [Payment Methods] [Best Sellers]

Date filter: [From: ____] [To: ____]  [Apply]   [Export CSV ↓]

Report content area (changes per tab):
  - Daily Summary: table of dates × revenue, orders, avg
  - Shift Report: table of shifts × cashier × sales × voids
  - Revenue Trend: line chart (weekly/monthly toggle)
  - Payment Methods: donut chart + table breakdown
  - Best Sellers: ranked list with bar indicator
```

**Chart style:**
- Line chart: `--color-brand` line, `--color-brand-light` fill
- Donut chart: brand amber for cash, `--color-info` for digital
- No 3D, no shadows on chart elements
- Always show data labels

---

### Screen 8 — Menu Management

**Purpose:** Admin creates, edits, and manages menu items and categories.

**Layout:**
```
Page title: "Menu"                          [+ Add Item]

Category filter: [All] [Makanan] [Minuman] [+ Add Category]

Item list:
┌─────────────────────────────────────────────────────────┐
│ [img] Nasi Goreng          Rp 25.000   ● Available  [⋮] │
│       Makanan                                            │
├─────────────────────────────────────────────────────────┤
│ [img] Es Teh Manis         Rp  7.000   ○ Unavailable[⋮] │
│       Minuman                                            │
└─────────────────────────────────────────────────────────┘

[⋮] menu: Edit | Toggle Availability | Delete
```

**Add / Edit Item drawer (slides in from right):**
```
Item Name         [__________________]
Category          [Dropdown ▾        ]
Price (Rp)        [__________________]
Image             [Upload or URL     ]
Available         [Toggle on/off     ]
Description       [__________________]  (optional)

[Cancel]                    [Save Item]
```

---

### Screen 9 — Staff Management

**Purpose:** Admin manages cashier accounts.

**Layout:**
```
Page title: "Staff"                         [+ Add Staff]

┌────────────────────────────────────────────────────┐
│ Ana Putri        Cashier    ● Active     [Edit] [⋮] │
├────────────────────────────────────────────────────┤
│ Budi Santoso     Cashier    ○ Inactive   [Edit] [⋮] │
└────────────────────────────────────────────────────┘

[⋮] menu: Deactivate | Reset Password | Delete
```

**Add / Edit Staff modal:**
```
Full Name    [__________________]
Username     [__________________]
Role         [Cashier ▾]  (only Cashier for v1.0)
Password     [__________________]  (shown only on Add, not Edit)

[Cancel]                [Save]
```

---

### Screen 10 — Settings

**Purpose:** Admin configures business profile and payment assets.

**Sections:**
```
Business Info
  Business Name     [__________________]
  Address           [__________________]
  Tax Rate (%)      [11              ]
  Receipt Footer    [__________________]  e.g. "Thank you!"

QRIS
  [Upload QRIS Image]
  Preview: [QR image thumbnail]
  Note: "This image will be shown to customers during QRIS payment"

[Save Changes]
```

---

## 4. Interaction Patterns

### 4.1 Adding Items to Cart

1. Tap menu item card
2. Card pulses (scale 1.0 → 1.08 → 1.0, 150ms ease-out)
3. Cart item count badge increments with a bounce animation
4. If item already in cart: quantity increments, no duplicate row

### 4.2 Order Type Toggle

- Default on every new order: **Dine-in**
- Toggle is a styled `<select>` or segmented control: `[Dine-in] [Takeaway]`
- Selecting Takeaway: table number field slides out (CSS height transition, 150ms)
- Selecting Dine-in: table number field slides back in
- Order type is shown as a badge on receipt and order history

### 4.3 Discount Application

1. Tap `[+ Add discount]` in cart footer
2. Small inline form appears:
   ```
   Type: [Fixed Rp] [Percent %]   Amount: [______]   Reason: [______]
   [Apply]
   ```
3. On Apply: discount line updates in real-time, total recalculates
4. To remove: tap × on the discount line

### 4.4 Payment Confirmation Flow

```
Cart → [Pay Now] → Payment Modal → select method → confirm
  → if cash: verify change ≥ 0
  → if QRIS/transfer/card: cashier taps "Payment Received"
→ [Confirm Payment] → loading state on button
→ API call: POST /orders/{id}/pay
→ success: close Payment Modal, open Receipt Modal
→ error: show error toast, keep modal open
```

### 4.5 Void / Cancel

**Unpaid order (discard):**
1. Tap [Discard] in cart
2. Confirm dialog: "Discard this order? This cannot be undone." [Cancel] [Discard]
3. On confirm: clear cart, reset order number

**Paid order (void — admin only):**
1. In Order History or Reports, admin taps [⋮] → Void
2. Confirm dialog: "Void order #0042? This will mark it as void in reports." [Cancel] [Void]
3. On confirm: order status → Void, reflected in reports

### 4.6 Navigation Guards

- Cashier navigating away from `/pos` with items in cart: show warning — "You have an active order. Leave anyway?"
- Admin session expiry (8h JWT): redirect to `/login` with toast — "Session expired, please log in again"

---

## 5. Empty & Error States

### 5.1 Empty States

| Context | Message | Action |
|---|---|---|
| Cart is empty | "No items yet. Tap a menu item to start." | — |
| No menu items | "No items in this category." | — |
| No orders in history | "No orders this shift yet." | — |
| No search results | "No items match '[query]'." | Clear search |
| Report with no data | "No data for this period." | Change date range |

Empty state anatomy:
```
[Icon — outlined, 48px, --color-muted]
[Primary message — --text-md, --weight-semibold, --color-text]
[Secondary message — --text-sm, --color-text-sub]
[Action button — optional, secondary variant]
```

### 5.2 Error States

| Trigger | Toast message | Duration |
|---|---|---|
| Network error on pay | "Payment failed. Check connection and try again." | 5s |
| API error on load | "Couldn't load menu. Pull to refresh." | persistent |
| Auth error | "Session expired. Logging you out." | 3s → redirect |
| Void failed | "Could not void order. Try again." | 4s |

**Toast anatomy:**
- Position: top-center, 16px from top
- Width: auto, max 400px
- Variants: error (red left border), success (green left border), info (blue left border)
- Animation: slide down + fade in, auto-dismiss

### 5.3 Loading States

| Context | Treatment |
|---|---|
| Menu loading | Skeleton grid — 6 placeholder cards in 3-column grid |
| Cart submitting | Spinner on Pay Now button, inputs disabled |
| Report loading | Skeleton rows in table |
| Dashboard KPIs | Skeleton cards (same dimensions as real cards) |

---

## 6. Responsive Behavior

### 6.1 POS Checkout

| Breakpoint | Layout |
|---|---|
| ≥ 768px (tablet) | Two-panel side-by-side (60/40 split) |
| < 768px (phone) | Bottom tab navigation: Menu tab / Cart tab with badge |

### 6.2 Admin Dashboard / Reports

| Breakpoint | Layout |
|---|---|
| ≥ 1024px | Left sidebar + main content |
| 768–1023px | Collapsible sidebar (hamburger) + main content |
| < 768px | Bottom navigation + stacked content |

### 6.3 Modals

- On tablet: centered with backdrop
- On phone: bottom sheet (slides up from bottom, full width, rounded top corners)

---

## 7. Accessibility

- All interactive elements must be reachable by keyboard
- Minimum contrast ratio: 4.5:1 for normal text, 3:1 for large text
- Touch targets minimum 44×44px (see Section 1.7)
- Form inputs must have visible labels (not placeholder-only)
- Error messages must be associated with their input (`aria-describedby`)
- Loading states must announce to screen readers (`aria-live="polite"`)

---

## 8. Localization Notes

- **Currency:** Indonesian Rupiah (Rp). Format: `Rp XX.XXX` (dot as thousands separator, no decimal)
- **Language:** UI in Indonesian or bilingual (Indonesian primary, English secondary). Receipt footer defaults to Indonesian.
- **Date format:** `DD MMM YYYY` (e.g. `18 Mei 2026`) on receipts; `DD/MM/YYYY` in table views
- **Time format:** 24-hour (`19:23`)
- **Tax:** Default 11% (PPN Indonesia). Configurable in Settings.

---

## 9. Component Checklist for Agents

Before marking a screen as complete, verify:

- [ ] All colors use tokens from Section 1.2 — no hardcoded hex values
- [ ] All font families from Section 1.3 — no system fonts or Arial
- [ ] All prices and order IDs use `--font-mono`
- [ ] Touch targets meet minimums from Section 1.7
- [ ] Empty state handled (Section 5.1)
- [ ] Loading state handled (Section 5.3)
- [ ] Error state handled (Section 5.2)
- [ ] Responsive layout matches Section 6 breakpoints
- [ ] Order type badge (Dine-in / Takeaway) visible wherever orders are displayed
- [ ] Cashier cannot access admin routes (enforced client-side redirect)

---

*— End of Document —*
