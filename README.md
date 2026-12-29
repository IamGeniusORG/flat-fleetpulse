# FleetPulse — Delivery Partner Dashboard

A clean, mobile-first, flat-root **React + Vite** dashboard built for delivery partners to track **current orders**, **daily earnings**, and **performance metrics** in real time using browser `localStorage`.

> Looking for the full modular multi-portal ecosystem (`crave` customer storefront, `Chef Studio` kitchen/inventory console, Leaflet maps, Dexie.js IndexedDB, PWA/APK)? See [Internvia_DeliveryDashboard](https://github.com/IamGeniusORG/Internvia_DeliveryDashboard).

## Live Demo

- **Vercel Deployment:** `<add-new-vercel-url-after-deploy>`

## Features

- **Orders Tab (`Live Queue` / `Completed`):**
  - Online / Offline shift toggle with active-trip protection
  - Guarded status pipeline: `Pending → Accepted → Arrived → Picked Up → Delivered`
  - Live kitchen wait stopwatch when marked `Arrived`
  - 2-tap confirm guard for Reject / Cancel actions and Reset Demo Data
  - Pickup/drop addresses with `tel:` call & Google Maps links, line items, COD due-to-paid flip, and audit timeline
  - Responsive split inspector on desktop (`≥ 960px`) and slide-up bottom sheet on mobile/tablet
- **Earnings Tab:**
  - Live-derived total payout (`Base Fare + Customer Tips + Incentive Bonus`) with delta vs. yesterday
  - Cash vs. Digital breakdown, incentive milestones (`Bronze / Silver / Gold`), weekly CSS bar chart, and payout ledger
- **Metrics Tab:**
  - Inline SVG daily shift target progress ring (`X / 10 orders`)
  - Live KPI grid: Completed Orders, On-Time Rate, Acceptance Rate, Avg Rating, Avg Delivery Time, and Zone summary
- **Zero External UI/Chart/DB Packages:** Uses inline SVGs, pure CSS custom properties, and `localStorage` persistence.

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
npm install
npm run dev
```

Build & preview production bundle:

```bash
npm run build
npm run preview
```
