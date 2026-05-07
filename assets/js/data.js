(function () {
  window.BusinessToolsData = {
    projects: [
      {
        id: "01-invoice-generator",
        name: "Invoice Generator",
        problem: "Finance teams need quick quote-to-invoice workflows with tax and discount controls.",
        features: ["Dynamic line items", "Total calculations", "Local invoice archive"]
      },
      {
        id: "02-inventory-dashboard",
        name: "Inventory Dashboard",
        problem: "Operations teams need visibility into low-stock SKUs and fast quantity adjustments.",
        features: ["Status filters", "Stock adjustment actions", "Reorder risk KPIs"]
      },
      {
        id: "03-crm-pipeline",
        name: "CRM Pipeline",
        problem: "Sales managers need a visual way to move deals across pipeline stages.",
        features: ["Sortable kanban", "Owner filtering", "Pipeline value rollups"]
      },
      {
        id: "04-booking-calendar",
        name: "Booking Calendar",
        problem: "Admin teams need to avoid room scheduling conflicts and keep booking history.",
        features: ["Datepicker scheduling", "Conflict validation", "Status updates"]
      },
      {
        id: "05-expense-analyzer",
        name: "Expense Analyzer",
        problem: "Finance leads need categorized spend tracking and reimbursement visibility.",
        features: ["Category analytics", "Department filters", "Expense approval states"]
      },
      {
        id: "06-support-ticket-board",
        name: "Support Ticket Board",
        problem: "Support operations need SLA tracking and quick status management.",
        features: ["Priority triage", "SLA flags", "Ticket lifecycle actions"]
      },
      {
        id: "07-course-page-builder",
        name: "Course Page Builder",
        problem: "Education teams need to compose reusable course landing pages quickly.",
        features: ["Live preview", "Sortable sections", "Export-ready HTML"]
      },
      {
        id: "08-ecommerce-checkout-auditor",
        name: "Ecommerce Checkout Auditor",
        problem: "Growth teams need insight into checkout drop-off and payment failure points.",
        features: ["Funnel metrics", "Session-level issue flags", "Device and payment analysis"]
      },
      {
        id: "09-restaurant-order-manager",
        name: "Restaurant Order Manager",
        problem: "Kitchen and floor teams need synchronized order flow and timing.",
        features: ["Queue tracking", "Status transitions", "Priority handling"]
      },
      {
        id: "10-website-seo-audit-panel",
        name: "Website SEO Audit Panel",
        problem: "Marketing teams need fast SEO diagnostics before publishing pages.",
        features: ["Rule-based scoring", "Issue severity filters", "Audit history snapshots"]
      }
    ],
    clients: [
      { id: "CL-1002", name: "Northwind Retail Group", email: "ap@northwindretail.com" },
      { id: "CL-1041", name: "Peakline Logistics", email: "finance@peakline.io" },
      { id: "CL-1098", name: "Bluehaven Health", email: "accounts@bluehaven.health" },
      { id: "CL-1142", name: "SummitEd Learning", email: "billing@summited.io" }
    ],
    inventoryItems: [
      { sku: "ITM-100", name: "Industrial Label Printer", category: "Hardware", supplier: "Packline Supply", stock: 18, reorderLevel: 12, unitCost: 325 },
      { sku: "ITM-104", name: "Thermal Labels (4x6)", category: "Consumables", supplier: "Packline Supply", stock: 260, reorderLevel: 120, unitCost: 0.18 },
      { sku: "ITM-115", name: "Warehouse Barcode Scanner", category: "Hardware", supplier: "ScanSmart", stock: 7, reorderLevel: 10, unitCost: 210 },
      { sku: "ITM-128", name: "Safety Gloves (Pack)", category: "Safety", supplier: "IronGate Safety", stock: 42, reorderLevel: 30, unitCost: 8.6 },
      { sku: "ITM-132", name: "Pallet Stretch Wrap", category: "Consumables", supplier: "FlexWrap Co", stock: 11, reorderLevel: 20, unitCost: 5.9 },
      { sku: "ITM-146", name: "Forklift Battery Kit", category: "Maintenance", supplier: "LiftCore", stock: 3, reorderLevel: 5, unitCost: 980 }
    ],
    crmDeals: [
      { id: "DL-7001", company: "Aster Manufacturing", name: "ERP Migration", owner: "Nina Patel", value: 78000, stage: "Lead", lastTouch: "2026-05-03" },
      { id: "DL-7002", company: "Cityline Foods", name: "Fleet Monitoring Rollout", owner: "Leo Hart", value: 42000, stage: "Qualified", lastTouch: "2026-05-05" },
      { id: "DL-7003", company: "Wellstone Clinics", name: "Data Security Upgrade", owner: "Nina Patel", value: 56000, stage: "Proposal", lastTouch: "2026-05-01" },
      { id: "DL-7004", company: "Harbor Commerce", name: "CX Automation Suite", owner: "Jules Kim", value: 31000, stage: "Won", lastTouch: "2026-04-26" },
      { id: "DL-7005", company: "Oakline Telecom", name: "Support Portal Revamp", owner: "Jules Kim", value: 22000, stage: "Lost", lastTouch: "2026-04-18" }
    ],
    bookings: [
      { id: "BK-1001", room: "Atlas Room", date: "2026-05-08", time: "10:00", team: "Customer Success", attendees: 8, status: "Confirmed" },
      { id: "BK-1002", room: "Nova Room", date: "2026-05-08", time: "14:00", team: "Finance", attendees: 5, status: "Confirmed" },
      { id: "BK-1003", room: "Atlas Room", date: "2026-05-09", time: "09:30", team: "Marketing", attendees: 6, status: "Pending" }
    ],
    expenses: [
      { id: "EX-2201", date: "2026-05-01", department: "Marketing", category: "Advertising", vendor: "SearchAds Pro", amount: 2400, reimbursable: false, status: "Approved" },
      { id: "EX-2202", date: "2026-05-02", department: "Operations", category: "Software", vendor: "RouteCloud", amount: 890, reimbursable: false, status: "Pending" },
      { id: "EX-2203", date: "2026-05-03", department: "Sales", category: "Travel", vendor: "SkyFly", amount: 620, reimbursable: true, status: "Approved" },
      { id: "EX-2204", date: "2026-05-04", department: "People Ops", category: "Training", vendor: "LearnTrack", amount: 430, reimbursable: false, status: "Pending" },
      { id: "EX-2205", date: "2026-05-04", department: "Engineering", category: "Equipment", vendor: "DeskForge", amount: 1480, reimbursable: true, status: "Approved" }
    ],
    tickets: [
      { id: "TK-9001", client: "Northwind Retail Group", subject: "Invoice export missing tax column", priority: "High", assignee: "Marta S", status: "Open", slaDue: "2026-05-08", notes: "" },
      { id: "TK-9002", client: "Peakline Logistics", subject: "Inventory sync delay on SKU ITM-146", priority: "Medium", assignee: "Ibrahim T", status: "Pending", slaDue: "2026-05-09", notes: "Asked for logs." },
      { id: "TK-9003", client: "SummitEd Learning", subject: "Course page hero image not rendering", priority: "Low", assignee: "Marta S", status: "Resolved", slaDue: "2026-05-02", notes: "Resolved via CDN cache clear." }
    ],
    courseTemplates: [
      { title: "Data Analytics Bootcamp", subtitle: "A practical 6-week program for analysts", outcomes: ["Build KPI dashboards", "Automate weekly reporting", "Present stakeholder insights"], modules: [{ title: "Foundations", duration: "1 week" }, { title: "SQL Deep Dive", duration: "2 weeks" }] },
      { title: "Customer Success Accelerator", subtitle: "Retention playbooks for CS teams", outcomes: ["Design onboarding journeys", "Run churn analysis", "Create renewal plans"], modules: [{ title: "Lifecycle Mapping", duration: "1 week" }, { title: "QBR Strategy", duration: "1 week" }] }
    ],
    checkoutSessions: [
      { sessionId: "CH-5001", device: "Desktop", payment: "Card", cartValue: 245, stepReached: "Completed", error: "", country: "US" },
      { sessionId: "CH-5002", device: "Mobile", payment: "PayPal", cartValue: 89, stepReached: "Payment", error: "Gateway timeout", country: "UK" },
      { sessionId: "CH-5003", device: "Mobile", payment: "Card", cartValue: 152, stepReached: "Shipping", error: "Address validation failed", country: "CA" },
      { sessionId: "CH-5004", device: "Desktop", payment: "Card", cartValue: 410, stepReached: "Completed", error: "", country: "US" },
      { sessionId: "CH-5005", device: "Tablet", payment: "Apple Pay", cartValue: 76, stepReached: "Review", error: "Coupon calculation mismatch", country: "AU" },
      { sessionId: "CH-5006", device: "Mobile", payment: "Card", cartValue: 134, stepReached: "Payment", error: "3DS verification abandoned", country: "US" }
    ],
    menuItems: [
      { name: "Grilled Salmon Bowl", prepMinutes: 18 },
      { name: "Mushroom Risotto", prepMinutes: 22 },
      { name: "Chicken Caesar Wrap", prepMinutes: 12 },
      { name: "Spicy Shrimp Pasta", prepMinutes: 16 },
      { name: "Margherita Pizza", prepMinutes: 14 },
      { name: "Tofu Stir Fry", prepMinutes: 13 }
    ],
    seoPages: [
      { url: "https://northwind.example.com/pricing", titleLength: 58, metaDescriptionLength: 145, h1Count: 1, imagesWithAltPct: 96, loadTime: 2.2, brokenLinks: 0 },
      { url: "https://northwind.example.com/blog/warehouse-automation-checklist", titleLength: 72, metaDescriptionLength: 108, h1Count: 2, imagesWithAltPct: 82, loadTime: 3.8, brokenLinks: 3 },
      { url: "https://northwind.example.com/features/inventory-forecasting", titleLength: 49, metaDescriptionLength: 168, h1Count: 1, imagesWithAltPct: 74, loadTime: 2.9, brokenLinks: 1 },
      { url: "https://northwind.example.com/contact", titleLength: 35, metaDescriptionLength: 124, h1Count: 1, imagesWithAltPct: 100, loadTime: 1.5, brokenLinks: 0 }
    ]
  };
})();
