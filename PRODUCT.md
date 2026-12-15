# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- Frontend: Vue 3 + Vite + Vue Router + Vue I18n (UK primary, EN), GSAP, three.js.
- Backend: Node.js + Express REST API.
- Database: PostgreSQL. Development runs on embedded PGlite (no install); production points `DATABASE_URL` at a regular PostgreSQL server. Same SQL migrations for both.
- Money stored as `numeric(10,2)`; never float.
- Chosen by the user: "simplified full-stack" scope, embedded Postgres for dev.

## Users

- Guests in Ukraine (Kyiv) who want to order food for pickup or delivery from their phone, or book a table for a specific date and time.
- Restaurant staff (admin role) who manage the menu, prices, availability, incoming orders, reservations and site contact info.

## Product Purpose

Website of a single restaurant: show the menu, take online orders (pickup / delivery), take table reservations, and give staff one admin panel to run both. Success: a guest goes from menu to a confirmed order or reservation in a few taps; staff see and process it immediately.

## Brand

DEMO: the restaurant is fictional. Name, menu, prices, address and photos are placeholder demo data, clearly marked as such in seed data, and replaceable from the admin panel. No invented reviews, ratings, awards, certificates or statistics anywhere.

## Capabilities (confirmed scope)

- Menu with categories, dish detail (photos, description, allergens, price, availability).
- Cart (persisted), checkout with name, phone, email, pickup/delivery, address, payment method, comment.
- Orders saved in PostgreSQL with statuses: pending, confirmed, processing, shipped (out for delivery), completed, cancelled.
- Table reservations with statuses (pending, confirmed, cancelled, completed).
- Accounts: register, login, profile, order and reservation history.
- Admin panel (server-side role check): dishes, categories, photo upload, prices, availability, orders, reservations, customers, homepage content, contact info, dashboard (order count, order total, dish count, latest orders, popular dishes).
- Payment and delivery methods configurable in DB. No real payment provider: "pay on pickup / courier" only, with an integration point marked as requiring setup.

## Constraints

- No publishing or payment-provider connection without the owner's permission.
- All user-facing text in i18n files; all content data from the backend.
- Git: main / dev / feature/* with small commits.

## Open decisions

- Real restaurant name, menu, prices, address, hours, delivery zones and fees (currently demo).
