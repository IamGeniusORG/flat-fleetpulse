# FleetPulse — Delivery Partner Dashboard

A clean, mobile-first, flat-root **React + Vite** dashboard built for delivery partners to track **current orders**, **daily earnings**, and **performance metrics** in real time using browser `localStorage` (Internvia Web Development Internship — Step 1).

> Looking for the full modular multi-portal ecosystem (`crave` customer storefront, `Chef Studio` kitchen/inventory console, Leaflet maps, Dexie.js IndexedDB, PWA/APK)? See [Internvia_DeliveryDashboard](https://github.com/IamGeniusORG/Internvia_DeliveryDashboard).

## Live Demo & Repository

- **Live App (Vercel):** [https://flat-fleetpulse.vercel.app/](https://flat-fleetpulse.vercel.app/)
- **GitHub Repository:** [https://github.com/IamGeniusORG/flat-fleetpulse](https://github.com/IamGeniusORG/flat-fleetpulse)

## Features

- **Orders Tab (`Live Queue` / `Completed`):**
  - `Online / Offline` shift toggle with active-trip protection
  - Distinct dark-mode stage pills (`Pending` amber · `Accepted` sky · `Arrived` violet · `Picked Up` emerald · `Delivered` sage) separated from outlined neutral/gold payment badges (`COD`, `COD DUE`, `UPI`, `CARD`, `PAID`)
  - Guarded status pipeline: `Pending → Accepted → Arrived → Picked Up → Delivered`
  - Live kitchen wait stopwatch when marked `Arrived`
  - Vertical dashed route connector linking Pickup & Drop-off landmarks (`City Centre 2, Rajarhat`, `Salt Lake`, `New Town`)
  - **COD Quick Change helper:** 1-tap next round-hundred / `₹500` / `₹1000` / `₹2000` tender chips showing exact return change
  - Masked `Call Customer` (`tel:`) toast preview, Google Maps search link (`rel="noopener noreferrer"`), audit timeline, and 2-tap confirm guards for `Reject` and `Reset Demo`
  - Responsive split inspector on desktop (`≥ 960px`) and slide-up bottom sheet on mobile/tablet
- **Desktop Sidebar `Shift Snapshot`:**
  - Compact read-only card below navigation showing shift status, live **COD Cash-in-Hand** (summed from delivered COD trips), and daily target completion % (hidden cleanly on `< 768px`)
- **Earnings Tab:**
  - Live-derived total payout (`Base Fare + Customer Tips + Incentive Bonus`) with delta vs. yesterday
  - Cash vs. Digital breakdown, incentive milestones (`Bronze / Silver / Gold`), weekly CSS bar chart (`Today` highlighted), and payout ledger
- **Metrics Tab:**
  - Inline SVG daily shift target progress ring (`X / 10 orders`)
  - Live KPI grid: Completed Orders, On-Time Rate, Acceptance Rate, Avg Rating, Avg Delivery Time, and Zone summary
- **Design & Accessibility:**
  - Layered obsidian palette (`#0d0f14` base, `#141821` cards, `#1b202c` hover/raised, `rgba(255,255,255,0.08)` borders)
  - `tabular-nums` across all currency values, badges, distances, counters, chart figures, and timestamps
  - Respects `prefers-reduced-motion`; zero external icon, chart, map, or DB packages

## Flat Root Structure

```text
.gitignore
App.js
README.md
index.html
package.json
styles.css
vite.config.js
```

## Tech Stack

- **HTML5** (`index.html`)
- **CSS3** (`styles.css` — custom properties, tabular numerals, responsive `360px` to `1280px+`)
- **JavaScript (ES2022)** (`App.js`, `vite.config.js`)
- **React 18** + **Vite 6**

## Run Locally

```bash
git clone https://github.com/IamGeniusORG/flat-fleetpulse.git
cd flat-fleetpulse
npm install
npm run dev
```

Build & preview production bundle:

```bash
npm run build
npm run preview
```

## Author

- **Tanmay Dey** ([@IamGeniusORG](https://github.com/IamGeniusORG)) — `tanmayisgenius@gmail.com`
