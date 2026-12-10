AJ SPORTS ZONE — COMPLETE SITE + CLOUDFLARE PAGES FUNCTIONS

This package combines your uploaded index.html with backend API functions.
It does NOT include secure owner admin login or payment processing yet.

IMPORTANT: Keep a backup of the currently deployed site before replacing it.
Deploy the ENTIRE folder output (index.html plus functions/), never just functions/.

Your existing Pages D1 binding must remain:
  Variable name: DB
  Database: ajsportszone-db

DATABASE SETUP — RUN ONCE
Install Node.js on a computer, then:
  npx wrangler login
  npx wrangler d1 execute ajsportszone-db --remote --file=./schema.sql

DEPLOY
From the directory containing index.html, functions/ and schema.sql:
  npx wrangler pages deploy . --project-name=ajsportszone

If Wrangler reports that the directory contains unsupported files or you prefer
a clean deployment directory, make a folder containing only index.html and
functions/ and deploy that folder. Do not deploy this README/schema file if not needed.

API ROUTES
POST /api/contact
POST /api/bookings
POST /api/orders
GET and POST /api/reviews

FRONTEND INTEGRATION INCLUDED
- Contact form submits to D1 through /api/contact.
- Product enquiry form submits to /api/bookings.
- Cart checkout submits an order enquiry to /api/orders.
- Reviews submit to /api/reviews and only approved reviews display publicly.

IMPORTANT LIMITS
- Checkout is an order enquiry, not an online payment. No money is collected.
- Prices sent by the browser are not treated as authoritative. Confirm final price,
  stock, shoe size, delivery and payment with the customer.
- Reviews are hidden until approved. Do not expose customer information publicly.
- The existing Admin dashboard is still a local demo and is NOT secure or connected
  to D1. Do not use its PIN to protect real customer information.
- A separate secure owner-only admin authentication and private admin API still
  need to be implemented before staff can view or manage database records.
- Add abuse protection/rate limiting before publicly promoting the forms.
- Never put passwords, payment secrets or API keys in browser JavaScript.

BRAND LOGO: The supplied AJ Sports Zone logo is included as aj-sports-zone-logo.jpg. Keep this file beside index.html when deploying. It is used in the website header and as the browser tab icon.
