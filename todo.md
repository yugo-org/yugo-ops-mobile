# Yugo Operator Dashboard - Mobile App TODO

## Core Setup
- [x] Project initialization with React Native/Expo
- [x] Brand colors and theme configuration
- [x] Google Fonts integration (Geist Sans, Geist Mono)
- [x] Navigation structure and tab bar setup
- [x] Mock data constants (lib/mock-data.ts)

## Screens - Overview
- [x] Dashboard (/dashboard) - stat cards, revenue chart, trips table, fleet donut, alerts
- [x] Live Map (/map) - mock map with bus markers and route lines
- [x] Fleet Management (/fleet) - TanStack table with search/filter
- [x] Routes & Stops (/routes) - route list and stop editor
- [x] Trip Logs (/trips) - trip table with expandable rows
- [x] Revenue (/revenue) - revenue charts and conductor table
- [x] Passengers (/passengers) - passenger table and detail panel
- [x] Conductors (/conductors) - conductor table and detail panel
- [ ] Roles & Permissions (/roles) - role management
- [ ] Audit Logs (/audit) - audit log table
- [ ] Field Trial (/trial) - trial metrics and charts
- [ ] Settings (/settings) - organization, security, notifications, integrations, billing

## Dashboard Screen
- [x] Top bar with greeting and date
- [x] Notification bell with badge
- [x] Download Report button
- [x] Stat cards (Today's Revenue, Active Buses, Trips Today, Sync Failures)
- [ ] Revenue chart (Recharts AreaChart, 7D/30D/90D toggle)
- [x] Recent Trips table
- [ ] Fleet Status donut chart
- [x] Alerts panel with 3 alerts

## Live Map Screen
- [x] Filter bar (Route dropdown, Status pills, Last updated indicator)
- [x] Mock map area with dark background and grid lines
- [ ] SVG route lines (3 routes in different colors)
- [x] Bus markers (active, idle, offline states)
- [ ] Pulsing animation for active buses
- [ ] Stop markers on routes
- [x] Right panel with bus detail (slides in on marker click)

## Fleet Management Screen
- [x] Title and Add Bus button
- [x] Summary strip (31 Total, 23 Active, 3 Offline)
- [x] Search input and filter dropdowns
- [x] TanStack Table with 10 columns
- [ ] Sortable columns
- [x] Pagination (1-10 of 31)
- [ ] Row click → side panel with bus detail

## Routes & Stops Screen
- [x] Left panel: route list with 5 route cards
- [x] Right panel: route detail with tabs (Stops, Buses, Fares, Stats)
- [x] Stops tab: vertical list of stops with distances
- [x] Fares tab: editable fare configuration table
- [x] Add Stop and Save Fare Config buttons

## Trip Logs Screen
- [x] Date range filter pills (Today, Yesterday, Last 7D, Custom)
- [x] Route, Conductor, Status filters
- [x] Export CSV button
- [x] Summary stats strip
- [x] TanStack Table with 9 columns
- [x] Expandable rows with full trip detail
- [x] Pagination (1-15 of 1,847)

## Revenue Screen
- [x] Date range tabs (Today, This Week, This Month, Custom)
- [x] 4 stat cards (Gross, Net, Avg Fare, Refunds)
- [x] Revenue by Route bar chart
- [x] Revenue by Fare Type pie chart
- [x] Revenue by Conductor table
- [x] Khalti Settlement section

## Passengers Screen
- [x] Title with inline stats
- [x] Search input
- [x] Passenger type filter
- [x] TanStack Table with 8 columns
- [x] Row click → side panel with passenger detail
- [x] Suspend Account and Adjust Balance buttons in panel

## Conductors Screen
- [x] Title and Add Conductor button
- [x] Search input and status filter
- [x] TanStack Table with conductor data
- [x] Row click → side panel with conductor detail
- [x] Token management and performance stats

## Settings Screen
- [x] Tabs: Organization, Security, Notifications, Integrations, Billing
- [x] Organization: form fields and logo upload
- [x] Security: ECDSA key management, JWT settings, 2FA toggle
- [x] Notifications: toggle list
- [x] Integrations: Khalti and MQTT broker status
- [x] Billing: payment info and settlement history

## Global Components
- [ ] Loading skeleton loaders with shimmer animation
- [ ] Empty state components
- [ ] Error banner with auto-dismiss
- [ ] Modal for Add Bus/Conductor/Route
- [ ] Tooltips for truncated text
- [ ] Notifications panel (slides from right)
- [ ] Responsive design (mobile-first, tablet breakpoints)

## UI Polish
- [ ] Ensure all buttons are functional
- [ ] Verify all navigation flows work end-to-end
- [ ] Test responsive layout on mobile
- [ ] Check color consistency with brand palette
- [ ] Verify font usage (Geist Sans, Geist Mono)
- [ ] Add press feedback and haptics
- [ ] Test dark mode support

## Deployment
- [ ] Create checkpoint before publishing
- [ ] Generate APK via Publish button
- [ ] Verify app runs on device/emulator
