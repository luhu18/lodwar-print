# Lodwar Print & Stationery — Web & Job Tracker System (S11)

A fast, zero-hosting-fee one-page website and Google Sheets + Apps Script job tracking system built for **Lodwar Print & Stationery** on Main Street, Lodwar, Kenya.

- **Client:** Lodwar Print & Stationery (Lodwar Main Street, Turkana County)
- **Budget & Timeline:** KES 12,000 (~USD 95) · 2 weeks · Solo freelancer
- **Hosting Stack:** [GitHub Pages](https://pages.github.com/) (`KES 0/month` hosting) + custom domain (`.co.ke` / `.com`) + [Google Sheets](https://sheets.google.com/) + Google Apps Script

---

## What This Project Delivers

1. **One-Page Website (`index.html`, `styles.css`, `scripts.js`)**
   - Mobile-first layout tailored for 3G/4G connections in Lodwar.
   - Displays core services (**Vinyl Banners**, **T-Shirt Printing**, **School Exams**, **Business Cards**), shop hours, and a one-tap **Order via WhatsApp** button.
   - Pulls live KES prices from a published Google Sheet CSV tab, with built-in fallback prices if offline.
2. **Job Tracker Sheet (`Orders_Tracker`)**
   - Centralizes orders coming from **Walk-ins**, **WhatsApp**, and **Paper Slips**.
   - Tracks every order through **Ordered → Printed → Paid → Collected**.
3. **Daily "Jobs Due" Automation (`Code.gs` + `Due_Today` tab)**
   - Runs every morning (e.g., 7:00 AM EAT) via a time-driven trigger to refresh the `Due_Today` tab and email overdue or due-today uncollected jobs to the owner.
4. **Non-Technical Price & Counter Guide**
   - Lets shop staff update prices in Google Sheets without editing HTML, CSS, JavaScript, or Git.

---

## Repository Structure

```text
lodwar-print/
├── index.html     # One-page website markup and WhatsApp order CTA
├── styles.css     # Mobile-first styling and price table layout
├── scripts.js     # Fetches live prices from published Google Sheet CSV
└── README.md      # Project documentation and handover guide