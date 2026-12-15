# Полумисок (Polumysok): restaurant website (demo)

A restaurant website with a menu, online ordering (pickup or courier), table reservations, customer accounts and an admin panel. Two languages: Ukrainian (main) and English. Prices are in hryvnia.

**This is a demo.** The restaurant name, menu, prices, address, phone and opening hours are invented placeholders. Replace them in the admin panel (Content and contacts, Dishes, Sections) or in `server/src/seed.js` before going live.

## Stack

- Client: Vue 3, Vue Router, Vue I18n, Vite, GSAP for motion and three.js for the 3D plate (`client/`)
- API: Node.js 22+ and Express 5 (`server/`)
- Database: PostgreSQL. Development uses embedded PGlite (no install needed); production uses a regular PostgreSQL server through `DATABASE_URL`. The same SQL migrations run on both.

## Getting started

```powershell
npm run setup
```

That installs dependencies, applies the migrations and loads the demo data (sections, 15 dishes, delivery and payment methods, contacts, the admin account).

Run the API and the site in two terminals:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

Open http://localhost:5173. The site redirects to `/uk/` or `/en/`.

Admin panel: http://localhost:5173/uk/admin. The demo admin account comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (see `.env.example`). Change the password before any real use.

## Motion and dish art

- Every seeded dish has a plate drawn in code (`client/src/plate/art.js`). A photo uploaded in the admin panel replaces the drawing, also on the 3D plate. A new dish without a photo gets an empty painted plate.
- The site follows the system "reduce motion" setting. Visitors can override it with the link in the footer, stored in their browser.
- Without WebGL the home page shows a static opening and a dish grid.

## Tests

```powershell
npm test
```

API tests run against an in-memory database: menu localisation, order totals computed on the server, minimum order, refused online payment, admin access rules, the JSON-only write guard and reservation hours.

## Production

```powershell
npm run build
```

```powershell
npm start
```

`npm start` serves the API and the built site from one Node process on `PORT`. Set `DATABASE_URL`, `NODE_ENV=production` (secure cookies) and a strong `ADMIN_PASSWORD` before the first seed. Run it behind HTTPS.

## What is configurable

- Menu sections and dishes, prices, availability, allergens, photos: admin panel.
- Home page texts and contacts (address, phone, email, hours, map link): admin panel, Content and contacts.
- Delivery methods (price, minimum order) and payment methods: admin panel, Delivery and payment.
- Order statuses: pending, confirmed, processing, shipped, completed, cancelled. Reservation statuses: pending, confirmed, completed, cancelled.

## Online card payment: not connected

The `card_online` payment method exists but is marked as needing an integration and cannot be switched on. No payment provider is connected and no payment is simulated. To add one, implement the provider in `server/src/routes/orders.js` (where `payment_not_configured` is raised) with the provider's webhook confirming the order, then allow the method in the admin panel.

## Legal pages

Delivery, refunds, privacy and terms pages hold template text marked as such. They need review by the business before launch.
