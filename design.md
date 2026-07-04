# Yugo Operator Dashboard - Mobile App Design

## Design Philosophy

The Yugo Operator Dashboard is built for **mobile portrait orientation (9:16)** with **one-handed usage** as the primary constraint. All screens follow **Apple Human Interface Guidelines (HIG)** to feel like a first-party iOS app. The design prioritizes clarity, efficiency, and quick access to critical fleet management information.

---

## Screen List

| Screen | URL | Purpose |
|--------|-----|---------|
| Dashboard | /dashboard | Overview of fleet status, revenue, and alerts |
| Live Map | /map | Real-time bus location tracking with route visualization |
| Fleet Management | /fleet | View and manage all buses in the fleet |
| Routes & Stops | /routes | Configure routes, stops, and fare structures |
| Trip Logs | /trips | View detailed trip history and sync status |
| Revenue | /revenue | Revenue analytics and settlement tracking |
| Passengers | /passengers | Manage passenger accounts and wallet balances |
| Conductors | /conductors | Manage conductor accounts and tokens |
| Roles & Permissions | /roles | Configure user roles and access levels |
| Audit Logs | /audit | View system audit trail and security events |
| Field Trial | /trial | Monitor pilot program metrics and incidents |
| Settings | /settings | Organization, security, and integration settings |

---

## Primary Content and Functionality

### Dashboard
**Content:** Real-time fleet metrics, revenue summary, active alerts, and recent trips.

**Functionality:**
- Display 4 stat cards: Today's Revenue (NPR 84,320), Active Buses (23/31), Trips Today (1,847), Sync Failures (3)
- Revenue chart showing last 7 days with toggle for 7D/30D/90D views
- Recent trips table (5 rows) with status indicators
- Fleet status donut chart (Active/Idle/Offline)
- Alerts panel (3 critical alerts with dismiss buttons)

**Key User Flows:**
1. User opens app → Dashboard loads → sees fleet status at a glance
2. User taps alert → detail view or action (e.g., view bus location, renew token)
3. User taps "View All" on trips table → navigates to Trip Logs screen

---

### Live Map
**Content:** Real-time bus positions, route visualization, and bus detail panel.

**Functionality:**
- Dark-styled mock map with CSS grid lines suggesting city blocks
- 3 colored SVG route lines (Purple: Ratna Park→Lagankhel, Blue: New Bus Park→Koteshwor, Green: Thamel→Koteshwor)
- 8-10 bus markers at different points on routes
- Active buses: violet filled circle with white number, pulsing animation
- Idle buses: grey filled circle
- Offline buses: red filled circle with warning icon
- Stop markers: small white dots on route lines
- Right panel (slides in on marker tap): Bus number, Conductor name, Route, Status, Speed, Last ping, Trips today, Revenue today, Token expiry, "View Trip Log" button

**Key User Flows:**
1. User opens Live Map → sees all routes and bus positions
2. User filters by route or status → map updates
3. User taps bus marker → detail panel slides in from right
4. User taps "View Trip Log" → navigates to Trip Logs with bus filter applied

---

### Fleet Management
**Content:** Searchable, filterable table of all buses with key metrics.

**Functionality:**
- Search input: "Search by bus number, conductor..."
- Filter dropdowns: Status (All/Active/Idle/Offline), Route
- TanStack Table: Bus ID, Route, Conductor, Status, Trips Today, Revenue Today, Last Ping, Actions
- 10 rows per page, sortable columns
- Pagination: "Showing 1-10 of 31 buses"
- Row tap → side panel with full bus detail (same as Live Map panel)
- "Add Bus" button (top right, filled violet)

**Key User Flows:**
1. User searches "KA-01" → table filters to matching buses
2. User filters by Status "Offline" → shows only offline buses
3. User taps bus row → detail panel appears
4. User taps "Add Bus" → modal opens for new bus entry

---

### Routes & Stops
**Content:** Route configuration with stop management and fare settings.

**Functionality:**
- Left panel (380px): Route list with 5 cards (each with colored left border, route name, stops count, distance, base fare, active buses count)
- Right panel: Route detail with tabs (Stops, Buses, Fares, Stats)
- Stops tab: Vertical list of stops with distance from previous stop, edit icon
- Fares tab: Editable table (Passenger Type, Base Fare, Per KM, Max Fare)
- "Add Stop" and "Save Fare Config" buttons

**Key User Flows:**
1. User taps route card → right panel shows route detail
2. User taps edit icon on stop → inline edit mode
3. User edits fare values → taps "Save Fare Config" → saves changes
4. User taps "Add Stop" → form to add new stop

---

### Trip Logs
**Content:** Detailed trip history with sync status and expandable detail rows.

**Functionality:**
- Date range filter pills: Today (active), Yesterday, Last 7D, Custom
- Route dropdown filter
- Conductor dropdown filter
- Status filter: All / Synced / Pending / Failed
- "Export CSV" button
- Summary stats: "1,847 trips · NPR 84,320 revenue · 3 failed · 98.8% sync rate"
- TanStack Table: Trip ID, Passenger, Route, Board Stop, Alight Stop, Fare, Type, Conductor, Status, Time
- 15 rows per page, expandable rows (tap to see token hash, device ID, GPS, sync timestamp, fare breakdown)
- Pagination: "Showing 1-15 of 1,847"

**Key User Flows:**
1. User filters by date "Last 7D" → table updates
2. User taps trip row → expands to show full detail
3. User taps "Export CSV" → downloads trip data

---

### Revenue
**Content:** Revenue analytics, charts, and settlement information.

**Functionality:**
- Date range tabs: Today, This Week, This Month, Custom
- 4 stat cards: Gross Revenue (NPR 84,320), Net Revenue (NPR 79,604), Avg Fare (NPR 45.65), Refunds (NPR 0)
- Bar chart: Revenue by Route (5 bars)
- Pie chart: Revenue by Fare Type (Regular 68%, Student 18%, Senior 8%, Staff 6%)
- Table: By Conductor (Conductor name, Route, Trips, Gross, Net, Avg Fare)
- Khalti Settlement card: "Next settlement in 3 days", "Total pending: NPR 4,21,600", "Settlement cycle: Weekly", "View Settlement History" link

**Key User Flows:**
1. User taps "This Month" tab → charts and table update
2. User taps bar in chart → filters conductor table to that route
3. User taps "View Settlement History" → navigates to settlement detail

---

### Passengers
**Content:** Passenger account management and wallet tracking.

**Functionality:**
- Title with inline stats: "12,847 registered · 3,241 active today"
- Search input: "Search by name, phone, ID..."
- Filter pills: All / Regular / Student / Senior / Staff
- TanStack Table: ID, Name, Phone, Type, Wallet Balance, Total Trips, Last Trip, Status
- 10 rows per page
- Row tap → side panel with passenger detail (Profile: name, phone, type, joined date; Wallet: balance, Khalti status; Trip history: last 5 trips; "Suspend Account" and "Adjust Balance" buttons)

**Key User Flows:**
1. User searches "Subash" → table filters
2. User filters by Type "Student" → shows only student passengers
3. User taps passenger row → detail panel appears
4. User taps "Adjust Balance" → modal opens to modify wallet

---

### Conductors
**Content:** Conductor account management and performance tracking.

**Functionality:**
- Title and "Add Conductor" button
- Search input and status filter
- TanStack Table: Conductor ID, Name, Route, Status, Trips Today, Revenue Today, Token Expires, Last Ping, Actions
- 10 rows per page
- Row tap → side panel with conductor detail (Profile, Token info, Performance stats, "Renew Token" button)

**Key User Flows:**
1. User searches conductor name → table filters
2. User filters by Status "Token Expiring Soon" → shows conductors with expiring tokens
3. User taps conductor row → detail panel appears
4. User taps "Renew Token" → token is renewed

---

### Settings
**Content:** Organization, security, notification, and integration configuration.

**Functionality:**
- Tabs: Organization, Security, Notifications, Integrations, Billing
- Organization: Form fields (Org name, Contact email, Phone, Address), Logo upload
- Security: ECDSA Key Management (current key, creation/expiry dates, "Rotate Keys" button), JWT Settings (Conductor token TTL, Passenger token TTL), 2FA toggle
- Notifications: Toggle list (Bus offline, Conductor token expiring, Sync failure, Revenue milestone, Daily summary, Weekly settlement)
- Integrations: Khalti (Status, Merchant ID, Settlement cycle, "Disconnect" button), MQTT Broker (Status, Broker URL, QoS Level, "Test Connection" button)
- Billing: Payment info and settlement history

**Key User Flows:**
1. User taps Security tab → adjusts token TTL values
2. User toggles "Bus goes offline" notification → preference saved
3. User taps "Rotate Keys" → confirmation modal → keys rotated
4. User taps "Test Connection" on MQTT → connection tested and result shown

---

## Color Choices

| Element | Color | Hex | Usage |
|---------|-------|-----|-------|
| Background | Near White | #FAFAFA | Screen background |
| Sidebar | Deep Dark Navy | #0F0F1A | Sidebar background (desktop) |
| Primary | Deep Violet | #5B21B6 | Active nav, primary buttons, charts |
| Primary Light | Lighter Violet | #7C3AED | Hover states |
| Accent | Turmeric Yellow | #F5C518 | Active nav left border, highlights |
| Success | Green | #10B981 | Synced status, success states |
| Warning | Amber | #F59E0B | Pending status, warnings |
| Error | Red | #EF4444 | Failed status, errors |
| Border | Light Grey | #E5E7EB | Card borders, dividers |
| Text Primary | Dark | #0F0F0F | Body text |
| Text Muted | Grey | #6B7280 | Secondary text, labels |
| Sidebar Text | White | #FFFFFF | Sidebar text |

---

## Fonts

- **Geist Sans**: All UI text (headings, labels, body)
- **Geist Mono**: All numbers, IDs, token strings, amounts (e.g., "NPR 84,320", "YGO-2847", "KA-01-001")

---

## Mobile Adaptations

Since this is a mobile app (not a responsive web app), the desktop sidebar is replaced with a **bottom tab bar** for primary navigation. Key sections are accessible via tabs:

1. **Dashboard** (home icon)
2. **Live Map** (map pin icon)
3. **Fleet** (bus icon)
4. **Routes** (route icon)
5. **More** (three dots) → reveals additional screens (Trip Logs, Revenue, Passengers, Conductors, Roles, Audit, Trial, Settings)

Each screen is optimized for portrait orientation with one-handed thumb access. Tables scroll horizontally on small screens. Modals and side panels slide in from edges for detail views.

---

## Interaction Patterns

- **Press Feedback**: Buttons scale to 0.97 with light haptic feedback
- **Loading**: Skeleton loaders with shimmer animation (no spinners)
- **Empty States**: Centered icon + heading + subtext + CTA button
- **Errors**: Red banner at top with auto-dismiss after 5 seconds
- **Modals**: Dark overlay, white card, max width 560px, border-radius 16px
- **Tooltips**: Dark background, white text, appear on long press or hover

---

## Responsive Breakpoints

- **Mobile** (< 600px): Full-width, bottom tab bar, horizontal table scroll
- **Tablet** (600px - 1024px): Two-column layouts where applicable
- **Desktop** (> 1024px): Three-column layouts, sidebar navigation (if deployed to web)
