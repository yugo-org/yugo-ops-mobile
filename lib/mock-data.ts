/**
 * Mock Data for Yugo Operator Dashboard
 * All data is hardcoded for development and demo purposes.
 * Replace with real API calls when backend is ready.
 */

// ============================================================================
// DASHBOARD DATA
// ============================================================================

export const dashboardStats = {
  todayRevenue: {
    value: "NPR 84,320",
    change: "+12%",
    trend: "up",
  },
  activeBuses: {
    value: "23 / 31",
    subtitle: "8 offline or idle",
  },
  tripsToday: {
    value: "1,847",
    subtitle: "342 in last hour",
  },
  syncFailures: {
    value: "3",
    subtitle: "All auto-retrying",
  },
};

export const revenueChartData = [
  { day: "Mon", revenue: 62000 },
  { day: "Tue", revenue: 71000 },
  { day: "Wed", revenue: 58000 },
  { day: "Thu", revenue: 79000 },
  { day: "Fri", revenue: 84000 },
  { day: "Sat", revenue: 91000 },
  { day: "Sun", revenue: 84320 },
];

export const recentTrips = [
  {
    id: "YGO-2847",
    route: "Ratna Park→Lagankhel",
    conductor: "Ram B.",
    fare: "NPR 25",
    status: "Synced",
    time: "9:41 AM",
  },
  {
    id: "YGO-2846",
    route: "New Bus Park→Koteshwor",
    conductor: "Sita K.",
    fare: "NPR 35",
    status: "Synced",
    time: "9:38 AM",
  },
  {
    id: "YGO-2845",
    route: "Kalanki→Ratna Park",
    conductor: "Hari M.",
    fare: "NPR 25",
    status: "Pending",
    time: "9:35 AM",
  },
  {
    id: "YGO-2844",
    route: "Balkhu→Lagankhel",
    conductor: "Ram B.",
    fare: "NPR 30",
    status: "Synced",
    time: "9:31 AM",
  },
  {
    id: "YGO-2843",
    route: "Thamel→Baneshwor",
    conductor: "Priya S.",
    fare: "NPR 20",
    status: "Failed",
    time: "9:28 AM",
  },
];

export const fleetStatus = {
  active: 23,
  idle: 5,
  offline: 3,
  total: 31,
};

export const alerts = [
  {
    id: 1,
    type: "offline",
    title: "Bus KA-01-001 offline for 23 min",
    subtitle: "Tap to view location",
    time: "9:18 AM",
  },
  {
    id: 2,
    type: "warning",
    title: "Sync queue on Bus KA-02-007 has 47 pending trips",
    subtitle: "Auto-retry in 2 min",
    time: "9:35 AM",
  },
  {
    id: 3,
    type: "warning",
    title: "Conductor Ram Bahadur token expires in 2 hours",
    subtitle: "Tap to renew",
    time: "9:00 AM",
  },
];

// ============================================================================
// FLEET DATA
// ============================================================================

export const buses = [
  {
    id: "KA-01-001",
    route: "Ratna Park→Lagankhel",
    conductor: "Ram Bahadur",
    status: "Active",
    tripsToday: 14,
    revenueToday: "NPR 3,850",
    lastPing: "2s ago",
  },
  {
    id: "KA-01-002",
    route: "New Bus Park→Koteshwor",
    conductor: "Sita Kumari",
    status: "Active",
    tripsToday: 11,
    revenueToday: "NPR 3,220",
    lastPing: "5s ago",
  },
  {
    id: "KA-01-003",
    route: "Kalanki→Ratna Park",
    conductor: "Hari Mohan",
    status: "Active",
    tripsToday: 16,
    revenueToday: "NPR 4,100",
    lastPing: "1s ago",
  },
  {
    id: "KA-02-007",
    route: "Thamel→Baneshwor",
    conductor: "Priya Shrestha",
    status: "Idle",
    tripsToday: 8,
    revenueToday: "NPR 2,100",
    lastPing: "4m ago",
  },
  {
    id: "KA-02-008",
    route: "Balkhu→Lagankhel",
    conductor: "Bikram Rai",
    status: "Active",
    tripsToday: 12,
    revenueToday: "NPR 3,440",
    lastPing: "3s ago",
  },
  {
    id: "KA-03-001",
    route: "Maharajgunj→Patan",
    conductor: "Deepa Tamang",
    status: "Active",
    tripsToday: 9,
    revenueToday: "NPR 2,700",
    lastPing: "7s ago",
  },
  {
    id: "KA-03-004",
    route: "Chabahil→Kalimati",
    conductor: "Rajan Shrestha",
    status: "Offline",
    tripsToday: 0,
    revenueToday: "NPR 0",
    lastPing: "23m ago",
  },
  {
    id: "KA-04-002",
    route: "Koteshwor→Thamel",
    conductor: "Anita Gurung",
    status: "Active",
    tripsToday: 13,
    revenueToday: "NPR 3,610",
    lastPing: "4s ago",
  },
  {
    id: "KA-04-005",
    route: "Baneshwor→Kalanki",
    conductor: "Suresh Magar",
    status: "Idle",
    tripsToday: 6,
    revenueToday: "NPR 1,850",
    lastPing: "8m ago",
  },
  {
    id: "KA-05-001",
    route: "Lagankhel→New Bus Park",
    conductor: "Kamala KC",
    status: "Offline",
    tripsToday: 0,
    revenueToday: "NPR 0",
    lastPing: "1h ago",
  },
];

export const busDetail = {
  id: "KA-01-023",
  conductor: "Ram Bahadur",
  route: "Ratna Park → Lagankhel",
  status: "Active",
  speed: "32 km/h",
  lastPing: "2s ago",
  tripsToday: 14,
  revenueToday: "NPR 3,850",
  tokenExpires: "4h 32m",
};

// ============================================================================
// ROUTES DATA
// ============================================================================

export const routes = [
  {
    id: 1,
    name: "Ratna Park → Lagankhel",
    color: "purple",
    stops: 12,
    distance: "8.4 km",
    baseFare: "NPR 45",
    activeBuses: 6,
  },
  {
    id: 2,
    name: "New Bus Park → Koteshwor",
    color: "blue",
    stops: 9,
    distance: "6.2 km",
    baseFare: "NPR 35",
    activeBuses: 4,
  },
  {
    id: 3,
    name: "Thamel → Baneshwor",
    color: "green",
    stops: 7,
    distance: "4.8 km",
    baseFare: "NPR 25",
    activeBuses: 3,
  },
  {
    id: 4,
    name: "Kalanki → Ratna Park",
    color: "yellow",
    stops: 11,
    distance: "7.1 km",
    baseFare: "NPR 40",
    activeBuses: 5,
  },
  {
    id: 5,
    name: "Balkhu → Chabahil",
    color: "red",
    stops: 15,
    distance: "10.2 km",
    baseFare: "NPR 55",
    activeBuses: 0,
  },
];

export const routeStops = {
  1: [
    { number: 1, name: "Ratna Park Bus Stop", distance: "start" },
    { number: 2, name: "Tripureshwor", distance: "0.8 km" },
    { number: 3, name: "Kalimati", distance: "1.2 km" },
    { number: 4, name: "Kalanki", distance: "2.1 km" },
    { number: 5, name: "Thankot Chowk", distance: "3.0 km" },
    { number: 6, name: "Balaju", distance: "3.8 km" },
    { number: 7, name: "Naxal", distance: "4.5 km" },
    { number: 8, name: "Bhaktapur Chowk", distance: "5.2 km" },
    { number: 9, name: "Sundarijal", distance: "6.1 km" },
    { number: 10, name: "Panauti", distance: "6.9 km" },
    { number: 11, name: "Banepa", distance: "7.6 km" },
    { number: 12, name: "Lagankhel", distance: "8.4 km" },
  ],
};

export const routeFares = {
  1: [
    { type: "Regular", baseFare: "NPR 15", perKm: "NPR 3.5", maxFare: "NPR 60" },
    { type: "Student", baseFare: "NPR 10", perKm: "NPR 2.5", maxFare: "NPR 40" },
    { type: "Senior", baseFare: "NPR 10", perKm: "NPR 2.5", maxFare: "NPR 40" },
    { type: "Staff", baseFare: "NPR 12", perKm: "NPR 3.0", maxFare: "NPR 50" },
  ],
};

// ============================================================================
// TRIP LOGS DATA
// ============================================================================

export const tripLogs = [
  {
    id: "YGO-2847",
    passenger: "Subash Thapa",
    route: "Ratna Park→Lagankhel",
    boardStop: "Ratna Park",
    alightStop: "Lagankhel",
    fare: "NPR 45",
    type: "Regular",
    conductor: "Ram B.",
    status: "Synced",
    time: "9:41 AM",
  },
  {
    id: "YGO-2846",
    passenger: "Anita Shrestha",
    route: "New Bus Park→Koteshwor",
    boardStop: "New Bus Park",
    alightStop: "Koteshwor",
    fare: "NPR 35",
    type: "Regular",
    conductor: "Sita K.",
    status: "Synced",
    time: "9:38 AM",
  },
  {
    id: "YGO-2845",
    passenger: "Ram Kumar KC",
    route: "Kalanki→Ratna Park",
    boardStop: "Kalanki",
    alightStop: "Ratna Park",
    fare: "NPR 20",
    type: "Senior",
    conductor: "Hari M.",
    status: "Pending",
    time: "9:35 AM",
  },
  {
    id: "YGO-2844",
    passenger: "Priya Tamang",
    route: "Balkhu→Lagankhel",
    boardStop: "Balkhu",
    alightStop: "Lagankhel",
    fare: "NPR 25",
    type: "Student",
    conductor: "Ram B.",
    status: "Synced",
    time: "9:31 AM",
  },
  {
    id: "YGO-2843",
    passenger: "Bikash Gurung",
    route: "Thamel→Baneshwor",
    boardStop: "Thamel",
    alightStop: "Baneshwor",
    fare: "NPR 30",
    type: "Regular",
    conductor: "Priya S.",
    status: "Failed",
    time: "9:28 AM",
  },
];

// ============================================================================
// REVENUE DATA
// ============================================================================

export const revenueStats = {
  gross: "NPR 84,320",
  net: "NPR 79,604",
  avgFare: "NPR 45.65",
  refunds: "NPR 0",
};

export const revenueByRoute = [
  { route: "Ratna Park→Lagankhel", revenue: 28400 },
  { route: "New Bus Park→Koteshwor", revenue: 18200 },
  { route: "Thamel→Baneshwor", revenue: 14100 },
  { route: "Kalanki→Ratna Park", revenue: 15800 },
  { route: "Balkhu→Chabahil", revenue: 7820 },
];

export const revenueByFareType = [
  { type: "Regular", percentage: 68 },
  { type: "Student", percentage: 18 },
  { type: "Senior", percentage: 8 },
  { type: "Staff", percentage: 6 },
];

export const conductorRevenue = [
  {
    name: "Ram Bahadur",
    route: "Ratna Park→Lagankhel",
    trips: 14,
    gross: "NPR 3,850",
    net: "NPR 3,620",
    avgFare: "NPR 275",
  },
  {
    name: "Sita Kumari",
    route: "New Bus Park→Koteshwor",
    trips: 11,
    gross: "NPR 3,220",
    net: "NPR 3,027",
    avgFare: "NPR 292",
  },
  {
    name: "Hari Mohan",
    route: "Kalanki→Ratna Park",
    trips: 16,
    gross: "NPR 4,100",
    net: "NPR 3,854",
    avgFare: "NPR 256",
  },
  {
    name: "Priya Shrestha",
    route: "Thamel→Baneshwor",
    trips: 8,
    gross: "NPR 2,100",
    net: "NPR 1,974",
    avgFare: "NPR 262",
  },
  {
    name: "Bikram Rai",
    route: "Balkhu→Lagankhel",
    trips: 12,
    gross: "NPR 3,440",
    net: "NPR 3,234",
    avgFare: "NPR 286",
  },
];

export const khaltiSettlement = {
  nextSettlement: "3 days",
  totalPending: "NPR 4,21,600",
  cycle: "Weekly",
  account: "Kathmandu Valley Transit — Khalti ****4521",
};

// ============================================================================
// PASSENGERS DATA
// ============================================================================

export const passengers = [
  {
    id: "P-001",
    name: "Subash Thapa",
    phone: "9841XXXXXX",
    type: "Student",
    walletBalance: "NPR 1,240",
    totalTrips: 47,
    lastTrip: "Today 9:41",
    status: "Active",
  },
  {
    id: "P-002",
    name: "Anita Shrestha",
    phone: "9802XXXXXX",
    type: "Regular",
    walletBalance: "NPR 450",
    totalTrips: 112,
    lastTrip: "Today 9:38",
    status: "Active",
  },
  {
    id: "P-003",
    name: "Ram Kumar KC",
    phone: "9851XXXXXX",
    type: "Senior",
    walletBalance: "NPR 80",
    totalTrips: 23,
    lastTrip: "Yesterday",
    status: "Active",
  },
  {
    id: "P-004",
    name: "Priya Tamang",
    phone: "9860XXXXXX",
    type: "Student",
    walletBalance: "NPR 2,100",
    totalTrips: 89,
    lastTrip: "Today 8:12",
    status: "Active",
  },
  {
    id: "P-005",
    name: "Bikash Gurung",
    phone: "9841XXXXXX",
    type: "Regular",
    walletBalance: "NPR 0",
    totalTrips: 156,
    lastTrip: "3 days ago",
    status: "Low Balance",
  },
];

// ============================================================================
// CONDUCTORS DATA
// ============================================================================

export const conductors = [
  {
    id: "C-001",
    name: "Ram Bahadur",
    route: "Ratna Park→Lagankhel",
    status: "Active",
    tripsToday: 14,
    revenueToday: "NPR 3,850",
    tokenExpires: "4h 32m",
    lastPing: "2s ago",
  },
  {
    id: "C-002",
    name: "Sita Kumari",
    route: "New Bus Park→Koteshwor",
    status: "Active",
    tripsToday: 11,
    revenueToday: "NPR 3,220",
    tokenExpires: "6h 15m",
    lastPing: "5s ago",
  },
  {
    id: "C-003",
    name: "Hari Mohan",
    route: "Kalanki→Ratna Park",
    status: "Active",
    tripsToday: 16,
    revenueToday: "NPR 4,100",
    tokenExpires: "8h 45m",
    lastPing: "1s ago",
  },
  {
    id: "C-004",
    name: "Priya Shrestha",
    route: "Thamel→Baneshwor",
    status: "Idle",
    tripsToday: 8,
    revenueToday: "NPR 2,100",
    tokenExpires: "2h 30m",
    lastPing: "4m ago",
  },
  {
    id: "C-005",
    name: "Bikram Rai",
    route: "Balkhu→Lagankhel",
    status: "Active",
    tripsToday: 12,
    revenueToday: "NPR 3,440",
    tokenExpires: "5h 10m",
    lastPing: "3s ago",
  },
];

// ============================================================================
// FIELD TRIAL DATA
// ============================================================================

export const trialMetrics = [
  {
    id: 1,
    title: "Transaction Success Rate",
    value: "99.2%",
    target: "≥ 95%",
    status: "PASSING",
  },
  {
    id: 2,
    title: "Avg Transaction Time",
    value: "1.2s",
    target: "< 2s",
    status: "PASSING",
  },
  {
    id: 3,
    title: "Journey Plan Accuracy",
    value: "94.7%",
    target: "≥ 90%",
    status: "PASSING",
  },
  {
    id: 4,
    title: "Token Verification Time",
    value: "210ms",
    target: "< 500ms",
    status: "PASSING",
  },
  {
    id: 5,
    title: "Passenger Adoption",
    value: "847 users",
    target: "500 pilot users",
    status: "PASSING",
  },
  {
    id: 6,
    title: "System Uptime",
    value: "99.8%",
    target: "≥ 99%",
    status: "PASSING",
  },
];

export const trialActivityData = [
  { day: "Jun 1", passengers: 12, conductors: 8 },
  { day: "Jun 5", passengers: 45, conductors: 28 },
  { day: "Jun 10", passengers: 120, conductors: 65 },
  { day: "Jun 15", passengers: 350, conductors: 180 },
  { day: "Jun 20", passengers: 650, conductors: 420 },
  { day: "Jun 25", passengers: 800, conductors: 600 },
  { day: "Jun 27", passengers: 847, conductors: 680 },
];

export const incidentLog = [
  {
    date: "Jun 14",
    type: "Sync Failure",
    description: "MQTT broker timeout on Bus KA-03-004",
    resolution: "Auto-reconnect",
    status: "Resolved",
  },
  {
    date: "Jun 12",
    type: "Token Expiry",
    description: "Conductor token expired unexpectedly",
    resolution: "Manual renewal",
    status: "Resolved",
  },
  {
    date: "Jun 10",
    type: "GPS Error",
    description: "Inaccurate location data on 3 buses",
    resolution: "Device recalibration",
    status: "Resolved",
  },
  {
    date: "Jun 8",
    type: "Network Issue",
    description: "High latency during peak hours",
    resolution: "Broker upgrade",
    status: "Resolved",
  },
  {
    date: "Jun 5",
    type: "Data Sync",
    description: "Passenger wallet sync delay",
    resolution: "Database optimization",
    status: "Resolved",
  },
];

// ============================================================================
// USER DATA
// ============================================================================

export const currentUser = {
  name: "Admin User",
  role: "Super Admin",
  organization: "Kathmandu Valley Transit",
};

export const organizationSettings = {
  name: "Kathmandu Valley Transit",
  email: "admin@yugoo.online",
  phone: "+977-1-4123456",
  address: "Kathmandu Valley, Nepal",
};

export const securitySettings = {
  ecdsaKeyCreated: "2025-01-15",
  ecdsaKeyExpires: "2026-01-15",
  conductorTokenTTL: "8 hours",
  passengerTokenTTL: "30 days",
  twoFactorEnabled: true,
};

export const notificationPreferences = {
  busOffline: true,
  conductorTokenExpiring: true,
  syncFailureThreshold: true,
  revenueMilestone: true,
  dailySummary: false,
  weeklySettlement: true,
};

export const integrations = {
  khalti: {
    status: "Connected",
    merchantId: "KVT-****-4521",
    settlementCycle: "Weekly",
  },
  mqtt: {
    status: "Connected",
    brokerUrl: "mqtt://broker.yugoo.online:1883",
    qosLevel: "1",
  },
};
