/** Tools grouped by the stage of building a company, each with a short guide to getting started. */
export const toolStages = [
  { id: "validate", label: "Test the idea", blurb: "Find out if people want it before you build it." },
  { id: "register", label: "Make it official", blurb: "Register the business and get the paperwork right." },
  { id: "plan", label: "Plan the work", blurb: "Keep tasks, notes and decisions in one place." },
  { id: "design", label: "Design and pitch", blurb: "Make it look credible: logos, decks, mock-ups." },
  { id: "launch", label: "Get online", blurb: "A store or site customers can find." },
  { id: "sell", label: "Find customers", blurb: "Track leads, email people, show up locally." },
  { id: "money", label: "Handle money", blurb: "Get paid, send invoices, keep the books." },
  { id: "measure", label: "Measure", blurb: "See what's working with real numbers." },
] as const;

export type StageId = (typeof toolStages)[number]["id"];

export type Tool = {
  slug: string;
  name: string;
  url: string;
  stage: StageId;
  pricing: "Free" | "Free plan" | "Paid";
  what: string;
  goodFor: string;
  steps: { title: string; text: string }[];
  tip: string;
  learn?: { label: string; url: string };
};

export const tools: Tool[] = [
  // Test the idea
  {
    slug: "google-trends",
    name: "Google Trends",
    url: "https://trends.google.com",
    stage: "validate",
    pricing: "Free",
    what: "Shows how interest in a search term changes over time and by region.",
    goodFor: "Checking whether demand for your idea is growing, seasonal or fading, and where in India it's strongest.",
    steps: [
      { title: "Search your idea in plain words", text: "Type what a customer would search, like “millet snacks”, not your brand name." },
      { title: "Set the region to India", text: "Use the location menu, then drill into states to see where interest is highest." },
      { title: "Stretch the time range", text: "Switch to “Past 5 years” to tell a lasting trend from a spike." },
      { title: "Compare alternatives", text: "Add up to five terms with “+ Compare” to see which wording or product people prefer." },
      { title: "Read related queries", text: "The rising queries at the bottom show what people want next, often good product ideas." },
    ],
    tip: "Trends shows relative interest, not absolute numbers. Use it to compare, then confirm with real customer conversations.",
  },
  {
    slug: "google-forms",
    name: "Google Forms",
    url: "https://forms.google.com",
    stage: "validate",
    pricing: "Free",
    what: "Free surveys and sign-up forms that save answers straight into Google Sheets.",
    goodFor: "Customer interviews at scale, waitlists and pre-orders before you build.",
    steps: [
      { title: "Start a blank form", text: "Sign in with a Google account at forms.google.com and choose Blank." },
      { title: "Ask about the problem, not your solution", text: "“How do you handle X today?” beats “Would you use my app?”" },
      { title: "Keep it under ten questions", text: "Mix multiple choice for easy analysis with one open question for surprises." },
      { title: "Collect contact details", text: "Add an optional email question so you can follow up with the most interested people." },
      { title: "Link it to Sheets", text: "In the Responses tab, choose “Link to Sheets” to sort and chart answers." },
    ],
    tip: "Share the form in places your target customers already gather, like WhatsApp groups, college clubs or Reddit, rather than with friends.",
  },

  // Make it official
  {
    slug: "startup-india",
    name: "Startup India portal",
    url: "https://www.startupindia.gov.in",
    stage: "register",
    pricing: "Free",
    what: "The government portal where startups apply for DPIIT recognition and find schemes, challenges and mentors.",
    goodFor: "Registered companies or LLPs that want Startup India benefits such as tax relief and easier compliance.",
    steps: [
      { title: "Register your entity first", text: "You need a private limited company, LLP or registered partnership firm before applying." },
      { title: "Create an account", text: "Sign up on startupindia.gov.in with your email and complete your startup profile." },
      { title: "Apply for DPIIT recognition", text: "Fill in the recognition form with your entity details, a short description of your innovation and supporting documents." },
      { title: "Track and download", text: "Follow the application in your dashboard and download the recognition certificate once approved." },
      { title: "Explore schemes", text: "Browse funding schemes, government challenges and events listed on the portal." },
    ],
    tip: "Write your innovation description clearly and specifically. Vague descriptions are a common reason applications are sent back.",
  },
  {
    slug: "udyam",
    name: "Udyam Registration",
    url: "https://udyamregistration.gov.in",
    stage: "register",
    pricing: "Free",
    what: "India's official, free online registration for micro, small and medium enterprises (MSMEs).",
    goodFor: "Any small business, including sole proprietors, that wants access to MSME schemes and easier credit.",
    steps: [
      { title: "Keep Aadhaar and PAN ready", text: "Registration uses the owner's Aadhaar (with linked mobile) and the business PAN." },
      { title: "Use the official site only", text: "Go to udyamregistration.gov.in. It's free; ignore sites that charge a fee." },
      { title: "Verify with OTP", text: "Enter your Aadhaar details and verify with the OTP sent to your linked mobile." },
      { title: "Fill in business details", text: "Add your business name, address, bank details and main activity." },
      { title: "Download the certificate", text: "You receive a Udyam registration number and can download the certificate online." },
    ],
    tip: "Registration is free and paperless. Many look-alike websites charge for it, so check the address bar.",
  },
  {
    slug: "gst-portal",
    name: "GST portal",
    url: "https://www.gst.gov.in",
    stage: "register",
    pricing: "Free",
    what: "The government portal for GST registration, filing returns and paying tax.",
    goodFor: "Businesses above the GST turnover threshold, or that sell across states or on marketplaces.",
    steps: [
      { title: "Check whether you need GST", text: "It depends on turnover, what you sell and where. Selling on most online marketplaces requires it." },
      { title: "Start a new registration", text: "On gst.gov.in, go to Services, then Registration, then New Registration." },
      { title: "Verify PAN, mobile and email", text: "You'll get a temporary reference number (TRN) after OTP verification." },
      { title: "Upload documents", text: "Use the TRN to complete the form with business address proof, bank details and photos." },
      { title: "Receive your GSTIN", text: "After verification you get a GST number and must file returns on time from then on." },
    ],
    tip: "Many founders use a chartered accountant for the first registration and filings, then take over once they understand the cycle.",
  },

  // Plan the work
  {
    slug: "notion",
    name: "Notion",
    url: "https://www.notion.com",
    stage: "plan",
    pricing: "Free plan",
    what: "A workspace for notes, documents, wikis and simple databases.",
    goodFor: "Writing your business plan, keeping meeting notes and running a small team's to-do list.",
    steps: [
      { title: "Sign up and create a workspace", text: "Use your work email. The free plan is enough for a small team." },
      { title: "Make a home page", text: "Create a page called “Company” and add sub-pages: Plan, Customers, Meetings." },
      { title: "Use a database for tasks", text: "Type /board to add a Kanban board with To do, Doing and Done." },
      { title: "Start from templates", text: "Templates for roadmaps, CRMs and meeting notes save time. Adapt them, don't over-build." },
      { title: "Invite your co-founder", text: "Share pages with edit access so everything lives in one place." },
    ],
    tip: "Keep it simple. Founders often spend more time designing Notion than doing the work.",
    learn: { label: "Notion Help Center", url: "https://www.notion.com/help" },
  },
  {
    slug: "trello",
    name: "Trello",
    url: "https://trello.com",
    stage: "plan",
    pricing: "Free plan",
    what: "Simple boards of cards that move across columns.",
    goodFor: "Seeing everything a small team is working on at a glance.",
    steps: [
      { title: "Create a board", text: "Name it after the project, like “Launch v1”." },
      { title: "Add three lists", text: "To do, Doing and Done is enough to start." },
      { title: "Turn tasks into cards", text: "One card per task, with an owner and a due date." },
      { title: "Move cards as work progresses", text: "Drag cards right; the board becomes your stand-up meeting." },
      { title: "Add checklists", text: "Break bigger cards into steps with a checklist inside the card." },
    ],
    tip: "Limit how many cards sit in Doing. Finishing beats starting.",
    learn: { label: "Trello guides", url: "https://www.atlassian.com/software/trello/guides" },
  },

  // Design and pitch
  {
    slug: "canva",
    name: "Canva",
    url: "https://www.canva.com",
    stage: "design",
    pricing: "Free plan",
    what: "Drag-and-drop design for social posts, posters, logos and presentations.",
    goodFor: "Your first pitch deck, social media graphics and a simple logo without a designer.",
    steps: [
      { title: "Pick the right size", text: "Search for “Pitch deck”, “Instagram post” or “Logo” so the canvas is the right shape." },
      { title: "Start from a template", text: "Choose a clean template and replace everything with your content." },
      { title: "Set your brand", text: "Choose two colours and one or two fonts and use them everywhere." },
      { title: "Write the deck story", text: "Problem, solution, market, traction, business model, team, the ask: one idea per slide." },
      { title: "Share or download", text: "Share a view link with investors or download as PDF." },
    ],
    tip: "Investors skim. Large text and one point per slide beat dense, decorated slides.",
  },
  {
    slug: "figma",
    name: "Figma",
    url: "https://www.figma.com",
    stage: "design",
    pricing: "Free plan",
    what: "Collaborative design for apps and websites, in the browser.",
    goodFor: "Mock-ups and clickable prototypes to show users before writing code.",
    steps: [
      { title: "Create a design file", text: "Sign up, start a new design file and add a frame sized for a phone or desktop." },
      { title: "Sketch the key screens", text: "Use rectangles and text to lay out the three or four screens that matter most." },
      { title: "Use community kits", text: "Free UI kits give you buttons, inputs and icons to work faster." },
      { title: "Link screens into a prototype", text: "In Prototype mode, connect buttons to screens and press Play." },
      { title: "Test with real people", text: "Share the prototype link and watch someone try it without help." },
    ],
    tip: "A clickable prototype can answer “would they use it?” for almost no cost.",
    learn: { label: "Figma Learn", url: "https://help.figma.com" },
  },

  // Get online
  {
    slug: "shopify",
    name: "Shopify",
    url: "https://www.shopify.com/in",
    stage: "launch",
    pricing: "Paid",
    what: "A platform for building an online store with products, payments and shipping.",
    goodFor: "D2C brands that want their own store, not only marketplace listings.",
    steps: [
      { title: "Start the free trial", text: "Sign up and answer the setup questions about what you sell." },
      { title: "Add products", text: "Good photos, clear titles, honest descriptions and prices including GST." },
      { title: "Pick a theme", text: "Start with a free theme; change colours and fonts to match your brand." },
      { title: "Set up payments and shipping", text: "Connect a payment provider and set shipping rates by region." },
      { title: "Connect your domain and launch", text: "Buy or connect a domain, place a test order, then open the store." },
    ],
    tip: "Launch with a few products done well, then add more once you see what sells.",
  },
  {
    slug: "google-business-profile",
    name: "Google Business Profile",
    url: "https://www.google.com/business/",
    stage: "launch",
    pricing: "Free",
    what: "Your free listing on Google Search and Maps.",
    goodFor: "Any business with a shop, office or local service area.",
    steps: [
      { title: "Search for your business first", text: "If a listing exists, claim it; otherwise create a new one." },
      { title: "Add accurate details", text: "Name, category, address or service area, phone, hours and website." },
      { title: "Verify ownership", text: "Google will ask you to verify by phone, email, video or post." },
      { title: "Add photos", text: "Real photos of your place, products and team build trust." },
      { title: "Ask customers for reviews", text: "Share your review link with happy customers and reply to every review." },
    ],
    tip: "Keep hours updated on holidays. Wrong hours are one of the fastest ways to lose a local customer.",
  },

  // Find customers
  {
    slug: "hubspot",
    name: "HubSpot CRM",
    url: "https://www.hubspot.com",
    stage: "sell",
    pricing: "Free plan",
    what: "A CRM to track contacts, companies and sales deals.",
    goodFor: "B2B founders who need to remember who they spoke to and what comes next.",
    steps: [
      { title: "Create a free account", text: "The free CRM covers contacts, companies, deals and email tracking." },
      { title: "Import your contacts", text: "Upload a spreadsheet of leads or connect your email." },
      { title: "Set up a deal pipeline", text: "Stages like Contacted, Demo, Proposal, Won, Lost." },
      { title: "Log every conversation", text: "Add notes and next steps after each call so nothing slips." },
      { title: "Review weekly", text: "Look at deals stuck in a stage and decide what to do next." },
    ],
    tip: "A CRM only works if you update it daily. Five minutes after each call is enough.",
    learn: { label: "HubSpot Academy", url: "https://academy.hubspot.com" },
  },
  {
    slug: "mailchimp",
    name: "Mailchimp",
    url: "https://mailchimp.com",
    stage: "sell",
    pricing: "Free plan",
    what: "Email newsletters, sign-up forms and simple automations.",
    goodFor: "Keeping a waitlist or early customers updated.",
    steps: [
      { title: "Create an audience", text: "Your list of subscribers. Import only people who agreed to hear from you." },
      { title: "Add a sign-up form", text: "Use the hosted form link or embed it on your site." },
      { title: "Write a welcome email", text: "Set an automation that greets new subscribers and says what to expect." },
      { title: "Send a short update", text: "One story, one image, one call to action works better than a long digest." },
      { title: "Check the report", text: "Look at opens and clicks, then improve subject lines and content." },
    ],
    tip: "Consistency matters more than design. A plain monthly email beats a fancy one sent once.",
    learn: { label: "Mailchimp Help", url: "https://mailchimp.com/help/" },
  },

  // Handle money
  {
    slug: "razorpay",
    name: "Razorpay",
    url: "https://razorpay.com",
    stage: "money",
    pricing: "Paid",
    what: "Accept payments in India by UPI, cards, net banking and wallets.",
    goodFor: "Taking payments on a website, app, or with payment links over WhatsApp.",
    steps: [
      { title: "Sign up and complete KYC", text: "You'll need business PAN, bank account details and business documents." },
      { title: "Try test mode", text: "Use the test dashboard to see how payments and refunds work before going live." },
      { title: "Start with payment links", text: "No website needed: create a link and share it with a customer." },
      { title: "Add a checkout", text: "Use a plugin for Shopify or WooCommerce, or integrate on your own site." },
      { title: "Watch settlements", text: "Track when money reaches your bank account and reconcile with your books." },
    ],
    tip: "Read the fee structure before launch and include payment fees in your pricing.",
    learn: { label: "Razorpay docs", url: "https://razorpay.com/docs/" },
  },
  {
    slug: "zoho-books",
    name: "Zoho Books",
    url: "https://www.zoho.com/in/books/",
    stage: "money",
    pricing: "Free plan",
    what: "GST-ready accounting, invoicing and expense tracking made in India.",
    goodFor: "Small businesses that need GST invoices and clean books for their accountant.",
    steps: [
      { title: "Set up your organisation", text: "Add business name, address, GSTIN (if registered) and financial year." },
      { title: "Connect your bank", text: "Link or import statements so transactions flow in." },
      { title: "Create your first invoice", text: "Add a customer and item, check the GST, then email the invoice." },
      { title: "Record expenses", text: "Snap receipts in the mobile app and categorise them." },
      { title: "Invite your accountant", text: "Give your CA access so filing and reviews are easier." },
    ],
    tip: "Do bookkeeping weekly. Catching up on months at once is painful and error-prone.",
  },
  {
    slug: "tallyprime",
    name: "TallyPrime",
    url: "https://tallysolutions.com",
    stage: "money",
    pricing: "Paid",
    what: "Desktop accounting and inventory software used by a very large number of Indian businesses and accountants.",
    goodFor: "Businesses whose accountants already use Tally, or that need strong inventory and GST features.",
    steps: [
      { title: "Install the trial", text: "Download TallyPrime from the official site and start the trial." },
      { title: "Create a company", text: "Enter company name, address, financial year and GST details." },
      { title: "Set up ledgers", text: "Create ledgers for customers, suppliers, bank and expenses." },
      { title: "Record vouchers", text: "Use sales, purchase, payment and receipt vouchers for daily entries." },
      { title: "Check reports", text: "Review the balance sheet, profit and loss and GST reports each month." },
    ],
    tip: "Ask your CA which software they prefer. Matching it saves time at filing season.",
  },

  // Measure
  {
    slug: "google-analytics",
    name: "Google Analytics",
    url: "https://analytics.google.com",
    stage: "measure",
    pricing: "Free",
    what: "Tracks website and app visitors, where they come from and what they do.",
    goodFor: "Knowing which marketing actually brings customers.",
    steps: [
      { title: "Create a property", text: "Sign in, create an account and a GA4 property for your site." },
      { title: "Add a web data stream", text: "Enter your site address to get a measurement ID." },
      { title: "Install the tag", text: "Paste the tag into your site, or connect through Shopify or your site builder." },
      { title: "Mark key events", text: "Mark sign-ups or purchases as key events so you can track conversions." },
      { title: "Read acquisition reports", text: "See which channels bring visitors who actually convert." },
    ],
    tip: "Add UTM tags to links you share so you can tell which post or campaign brought each visitor.",
    learn: { label: "Skillshop courses", url: "https://skillshop.exceedlms.com/student/path/18189-google-analytics" },
  },
  {
    slug: "mixpanel",
    name: "Mixpanel",
    url: "https://mixpanel.com",
    stage: "measure",
    pricing: "Free plan",
    what: "Product analytics: funnels, retention and what users do inside your app.",
    goodFor: "App and SaaS founders measuring activation and retention.",
    steps: [
      { title: "Create a project", text: "Sign up and create a project for your product." },
      { title: "Track a few key events", text: "Start with sign up, the core action and purchase. Don't track everything." },
      { title: "Build a funnel", text: "See where users drop off between sign-up and the core action." },
      { title: "Check retention", text: "Do users come back in week 2, week 4, week 8?" },
      { title: "Make one change, measure again", text: "Fix the biggest drop-off and compare cohorts." },
    ],
    tip: "Retention is the clearest sign of product-market fit. Watch it more than sign-ups.",
  },
];

export const toolBySlug = new Map(tools.map((t) => [t.slug, t]));
