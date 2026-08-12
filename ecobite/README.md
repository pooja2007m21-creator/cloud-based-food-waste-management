# 🌱 EcoBite — Smart Food Waste Management

A cloud-ready, frontend-only platform for reporting, monitoring, and reducing food waste in colleges and communities.

> **Report food waste. Create a better tomorrow.**

---

## 1. Problem Statement

Canteens, hostels, cafeterias, and campus events generate food waste every day, but almost none of it is measured. Without data on *what* is wasted, *where*, and *why*, institutions have no way to identify patterns or act on them. EcoBite turns everyday food waste into structured, visible data.

## 2. Objectives

- Let anyone quickly **report** food waste with category, quantity, location, and reason.
- Give staff a **live dashboard** of total, weekly, and monthly waste.
- Surface **analytics** — which categories, locations, and reasons drive the most waste.
- Calculate a demonstration **Sustainability Score** and **environmental impact** estimate.
- Encourage engagement through **achievements** and **notifications**.
- Demonstrate a realistic **path to a cloud-hosted production system**.

## 3. Features

| Area | What it does |
|---|---|
| Reporting | Guided form — category, quantity/unit, location, date/time, reason, optional note & photo, optional approximate geolocation |
| Dashboard | Total/weekly/monthly waste, top category, top location, weekly reduction % |
| Analytics | Bar chart (by category), doughnut chart (by location), line chart (8-week trend), horizontal bar (top reasons) — all via Chart.js |
| Report history | Searchable, filterable table with status badges (Reported / Under Review / Resolved) |
| Sustainability score | Animated progress ring, blended demo metric |
| Environmental impact | Estimated meals saved, water conserved, CO₂e avoided |
| Achievements | Four unlockable milestones based on real activity |
| Notifications | Toast system for submissions, weekly trend alerts, achievements |
| Live clock | Updates every second; used to timestamp reports |
| Theme | Light by default, optional dark mode, remembered via LocalStorage |
| Responsive | Desktop, laptop, tablet, and mobile layouts, with a mobile nav menu |

## 4. Technologies Used

- **HTML5** — semantic structure
- **CSS3** — custom properties, glassmorphism cards, gradients, responsive grid/flex layouts
- **Vanilla JavaScript (ES6+)** — no frameworks
- **Chart.js (CDN)** — bar, doughnut, and line charts
- **Browser LocalStorage** — the demo data layer
- **Geolocation API** — optional approximate location capture

No Python, Flask, Node.js (as a runtime), PHP, Java, backend server, or database is used. This is a static, frontend-only site.

## 5. Folder Structure

```
ecobite/
├── index.html                 # Single-page app: all views live here
├── README.md
├── LICENSE
├── .gitignore
│
├── css/
│   ├── variables.css          # Design tokens (colors, type, radius, shadow)
│   ├── main.css                # Layout, navbar, hero, cards, forms, tables, charts, footer
│   ├── animations.css          # Keyframes + reduced-motion support
│   └── responsive.css          # Breakpoints for tablet/mobile
│
├── js/
│   ├── app.js                  # Bootstrap: navigation, theme, clock, wiring
│   ├── components/
│   │   ├── report-form.js      # Form UI, chip selection, validation display, submit flow
│   │   ├── report-list.js      # Table rendering, search, filters, status advance
│   │   ├── statistics.js       # Sustainability score ring, impact cards, achievements
│   │   ├── charts.js           # All Chart.js chart instances
│   │   ├── notifications.js    # Toast notification system
│   │   └── dashboard.js        # Top-level stat cards
│   ├── services/
│   │   └── waste-service.js    # Business logic: add/read reports, achievements, demo seed
│   └── utils/
│       ├── storage.js          # The only module that touches LocalStorage
│       ├── validation.js       # Pure form-validation functions
│       ├── date-time.js        # Clock + date-range helpers
│       └── calculations.js     # Unit conversion, stats, score, impact formulas
│
├── assets/
│   ├── images/ (logo, food, recycling, backgrounds)
│   └── icons/
└── screenshots/
```

> **Note on `pages/`:** the brief describes separate pages (`report.html`, `reports.html`, etc.). This build implements them as **views inside `index.html`**, shown/hidden by `app.js`, so that the dashboard, charts, and report history can all share the same LocalStorage-backed state instantly, with no page reloads or state-syncing hacks. The JavaScript is still fully modular (see the `components/` split above) — only the delivery mechanism (one HTML shell) changed.

## 6. System Architecture

**This prototype:**

```
Student / Staff
      ↓
Web App (index.html + CSS + JS)
      ↓
Food Waste Reporting System (report-form.js → waste-service.js)
      ↓
Browser LocalStorage (demo data layer)
      ↓
Analytics Dashboard (dashboard.js, statistics.js, charts.js)
      ↓
Sustainability Insights (score, impact, achievements)
```

**A production version would look like:**

```
User
 ↓
Cloud Web Application (same HTML/CSS/JS, hosted on Netlify/Vercel/S3/etc.)
 ↓
Cloud API (e.g. Firebase Functions, Supabase Edge Functions, AWS API Gateway)
 ↓
Cloud Database (Firestore, Supabase Postgres, DynamoDB, Cosmos DB)
 ↓
Analytics (same chart logic, now querying the cloud database)
 ↓
Dashboard (same UI components, real multi-user data)
```

Because all persistence in this project already flows through a single module (`js/utils/storage.js`), migrating to a real backend means rewriting that one file to call a REST/SDK API instead of `localStorage`, plus adding `async/await` where the rest of the app currently reads data synchronously. No other file needs to change.

## 7. How Reporting Works

1. The user fills the form in `pages` view `report` (chips for category/reason, dropdowns for unit/location, date/time pickers, optional note/photo/approximate location).
2. On submit, `validation.js` checks every required field (and rejects future dates).
3. If valid, `waste-service.js` assigns an ID (`EB-0001`, `EB-0002`, …), a status of **Reported**, and a timestamp, then saves it via `storage.js`.
4. A `ecobite:report-added` custom event fires, which the dashboard, report table, charts, and hero stats all listen for — so everything updates instantly without a page reload.
5. New achievements are checked and toasted if unlocked.

## 8. LocalStorage Explanation

LocalStorage is used purely as a **stand-in for a real database** in this frontend-only demo. It:

- Persists reports, achievements, and theme choice **per browser**, not across devices or users.
- Has no authentication, validation on the server side, or multi-user sync — anyone with access to that browser can see/edit the data.
- Is capped at a few MB, which is more than enough for a demo but not for a real institution's data.

In production, this would be replaced by a proper cloud database (see §6 and §9) with server-side validation and multi-user access control.

## 9. Cloud Computing Concept

EcoBite is designed to be **cloud-ready**: the UI, validation, and calculation logic are already separated from persistence (`storage.js`). To go live, a team could:

1. Host the static site on a cloud platform (Netlify, Vercel, AWS S3 + CloudFront, Firebase Hosting).
2. Stand up a managed database — **Firebase Firestore**, **Supabase (Postgres)**, **AWS DynamoDB**, **Google Cloud Firestore**, or **Azure Cosmos DB** are all good fits for this data shape.
3. Rewrite `storage.js` to call that service's SDK/REST API instead of `localStorage`.
4. Add authentication (e.g. Firebase Auth) so each report is tied to a real user/institution.

## 10. Environmental Impact Formulas (Demo Only)

All figures below are **simplified estimates for demonstration**, not scientifically validated measurements:

- **Unit conversion:** 1 portion ≈ 0.35 kg, 1 item ≈ 0.2 kg (used only to sum mixed units).
- **Meals saved:** `kg wasted ÷ 0.4` (assumes ~0.4 kg per meal).
- **Water conserved:** `kg wasted × 1000 L` (rough average embedded-water estimate).
- **CO₂e avoided:** `kg wasted × 2.5 kg CO₂e`.
- **Sustainability Score (0–100):** 40% reporting engagement (capped at 25 reports) + 35% week-over-week reduction trend + 25% spread across reporting locations.

## 11. How to Run

No build step or server required:

1. Download/clone the `ecobite/` folder.
2. Open `index.html` directly in any modern browser, **or** serve it locally for the best experience:
   ```bash
   cd ecobite
   python3 -m http.server 8080
   # then visit http://localhost:8080
   ```
3. That's it — reports you submit persist in that browser's LocalStorage.

## 12. Cloud Deployment (Optional)

Since it's a static site, EcoBite can be deployed to any static host in minutes:

- **Netlify / Vercel:** drag-and-drop the `ecobite/` folder or connect a Git repo.
- **Firebase Hosting:** `firebase init hosting` → `firebase deploy`.
- **AWS S3 + CloudFront:** upload the folder to an S3 bucket configured for static website hosting.

## 13. Testing Checklist

- [x] Report submission validates required fields and rejects future dates
- [x] Reports persist in LocalStorage and survive a page reload
- [x] Dashboard stat cards update immediately after submission
- [x] Charts (bar, doughnut, line) update immediately after submission
- [x] Report search and filters (category/location/status) work together
- [x] Sustainability score ring animates to the correct percentage
- [x] Environmental impact cards recalculate on new data
- [x] Toast notifications fire for submissions, weekly trend, and achievements
- [x] Achievements unlock based on real activity and persist across reloads
- [x] Live clock updates every second and stamps new reports
- [x] Dark/light theme toggle persists via LocalStorage
- [x] Mobile layout: stacked cards, collapsible nav, responsive tables/charts

## 14. Limitations

- Single-browser, single-user data — no real multi-user sync or accounts.
- No server-side validation; all logic runs client-side and can be bypassed by a technical user.
- Environmental impact and sustainability score are illustrative formulas, not audited figures.
- Photo uploads are stored as base64 in LocalStorage, which is fine for a demo but not scalable.

## 15. Future Enhancements

- Real backend (Firebase/Supabase/AWS) with authentication and multi-institution support.
- Admin roles to manage report status and moderate submissions.
- Push notifications and scheduled digest emails.
- Exportable analytics reports (CSV/PDF).
- Integration with campus dining POS systems for automatic waste logging.

---

Built as a demonstration project — clean, modular, and ready to explain field-by-field in a college viva.
