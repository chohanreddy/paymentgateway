# 🎟️ EventHive - Modern Event Booking & Venue Management Platform

[![EventHive](https://img.shields.io/badge/EventHive-Premium-purple?style=for-the-badge&logo=react)](https://github.com/adeeshainduja/eventhive)

**EventHive** is a modern, full-stack web application designed to simplify event discovery, ticket booking, venue management, and event administration. Built with a focus on security, premium UI/UX, and role-based access control, it provides a smooth digital platform for attendees, organizers, venue owners, and administrators.

---

## ✨ Key Features

**Paris edition:** The sample catalogue is set across Paris neighbourhoods,
uses Europe/Paris dates and French-formatted EUR prices. Sample tickets cost
**€0.10**. Payments use Mollie's hosted checkout and test keys during development.

| 🇫🇷 Paris in Focus | 🎟️ Verified Tickets | 💶 Euro Pricing |
| :--- | :--- | :--- |
| **Paris neighbourhoods**: Sample events and venues span the city's arrondissements. | **Payment-verified e-tickets**: Mollie webhooks confirm payment before unique entry QR tickets are issued. | **EUR pricing**: Sample event prices and server-calculated totals use EUR. |
| **Local dates**: Event dates use the Europe/Paris timezone and French date formatting. | **Event QR sharing and check-in**: Organisers share event QR codes; authorised staff validate ticket QR codes once. | **Apple Pay**: Mollie's hosted checkout offers Apple Pay when the device, region, browser, and merchant profile support it. |

---

## 🔐 Booking and Payments

Attendees register and sign in before booking. EventHive reserves inventory and
calculates the amount on the server, then redirects to Mollie's hosted checkout.
Apple Pay is not simulated: Mollie displays it when the merchant profile and
shopper's device support it. The return page only reports internal status;
tickets are created exclusively after EventHive retrieves Mollie's authoritative
paid status from a webhook.

Each ticket receives an independent, random QR token. Customers can view or
print tickets from **My Tickets**. Event QR codes open the public event page and
are separate from entry-ticket QR codes. Organisers can review payment and QR
metrics, and authorised organisers can scan tickets or enter their references
manually.

The current implementation intentionally keeps attendee registration, login,
JWT sessions, and protected booking/ticket routes. This differs from the earlier
request to remove public authentication in favour of a hard-coded user; that
request has not been applied because it would weaken ownership checks for
payment status, tickets, and check-in.

---

## QR payment versus ticket entry

### Database-free demo

Set `VITE_DEMO_MODE=true` in `frontend/.env.local`, then run `npm run dev`
from `frontend`. No backend or MySQL is needed. A fixed Demo Attendee is signed
in automatically. Choose an event, continue to payment, create a demo reservation,
and choose Simulate paid, failed, or cancelled. Pending reservations remain pending
until an explicit simulation choice. Demo tickets and QR markers are not valid
for admission and never call Mollie. Data survives refresh in this browser's
localStorage under `eventhive_demo_bookings_v1`; clear that key to reset it.
Another device does not share that browser's data. Set the flag to `false` and
restart Vite to restore real authentication and backend/provider integration.
Do not enable demo mode for a real ticket-selling deployment.

EventHive has two intentionally separate QR flows:

1. **Payment QR:** after the server creates a Mollie payment, the app renders a QR containing only the exact HTTPS Mollie hosted-checkout URL. It opens checkout on another device; it is **not** a native Mollie QR payment method, and scanning it never proves payment.
2. **Ticket-entry QR:** only after a Mollie webhook retrieves and verifies the provider payment, EventHive issues an individual ticket QR. Staff scan that QR through the authenticated check-in endpoint, which verifies organiser scope, paid status, ticket state, and one-time use.

The current merchant integration creates Mollie hosted payments and does not configure a separate native QR method. Mollie displays only methods enabled for the merchant, profile, region, device, and payment. Do not describe the checkout-link QR as iDEAL QR, Payconiq, or another native QR method unless that provider method is explicitly enabled and integrated.

Payment status is authoritative only when returned by Mollie and checked against the stored payment id, booking reference, EUR currency, and server-reserved amount. Redirects, QR scans, and browser state are not payment confirmation. Duplicate and late webhook deliveries are safe because booking/payment/ticket mutations occur under the booking row lock and a confirmed booking never issues tickets again. A checkout attempt that failed before Mollie returned a provider id can be cancelled to release its reservation.

## 🛠️ Technology Stack

### **Frontend**
- ![React](https://img.shields.io/badge/react-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB) **React.js v19**
- ![Tailwind CSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=flat&logo=tailwind-css&logoColor=white) **Tailwind CSS v3.4**
- ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=flat&logo=react-router&logoColor=white) **React Router v7**
- ![Chart.js](https://img.shields.io/badge/chart.js-F5788D.svg?style=flat&logo=chart.js&logoColor=white) **Chart.js v4.3**

### **Backend**
- ![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=flat&logo=node.js&logoColor=white) **Node.js 20+** with **Express.js 5**
- ![MySQL](https://img.shields.io/badge/mysql-%2300f.svg?style=flat&logo=mysql&logoColor=white) **MySQL 8.x** with **Sequelize ORM v6**
- ![JSON Web Tokens](https://img.shields.io/badge/JWT-black?style=flat&logo=JSON%20web%20tokens) **JWT Auth** (Secure sessions)
- ![Multer](https://img.shields.io/badge/Multer-orange?style=flat) **Multer** (Event poster and venue image uploads)
- **Mollie** official Node SDK for hosted checkout, idempotent payment creation, and status retrieval

---

---

# 🎥 Project Demonstration

<p align="center">

[![Watch EventHive Demo](https://img.youtube.com/vi/lehDRmZ7vig/maxresdefault.jpg)](https://youtu.be/lehDRmZ7vig)

</p>

<p align="center">
Click the thumbnail above to watch the complete EventHive project demonstration.
</p>

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20.19+ (or 22.12+)
- MySQL Server 8.x

### Installation

1. **Install dependencies**
   ```bash
   npm install --prefix backend
   npm install --prefix frontend
   ```

2. **Create the local database**
   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS eventhive_db;"
   ```

   Copy `backend/.env.example` to `backend/.env` and set your local MySQL
   password and a private JWT secret.
   ```bash
   cp backend/.env.example backend/.env
   ```

3. **Configure and migrate the database**
   ```bash
   cd backend
   ```
   Set your local MySQL credentials, a private `JWT_SECRET`, and a Mollie test
   API key in `backend/.env`. Run the migration and seed the Paris sample data:
   ```bash
   npm run db:migrate
   npm run seed:paris
   ```

4. **Configure Mollie webhooks**
   Mollie must be able to reach the webhook over public HTTPS. For local
   development, expose port 5001 with a trusted tunnel (for example, ngrok) and
   set `PUBLIC_API_URL` to its HTTPS origin. EventHive constructs
   `/api/payments/webhook` from that origin. Keep `MOLLIE_API_KEY` in test mode;
   never put it in frontend environment variables.

5. **Run the backend and frontend in separate terminals**
   ```bash
   cd backend && npm run dev
   ```
   ```bash
   cd frontend && npm run dev
   ```

   Open the Vite URL printed in the frontend terminal (normally
   [http://localhost:5173](http://localhost:5173)). The frontend proxies API
   requests to the backend at `http://localhost:5001`; check
   [http://localhost:5001/api/health](http://localhost:5001/api/health) to
   verify the backend.

   Register an attendee account, sign in, and book a seeded event. A test payment
   can be completed only when the backend has a working Mollie test key, MySQL
   is running, and the webhook URL is reachable. To test organiser tools, an
   administrator must assign the account the existing `organizer` role. For a
   local-only test account, run this after registering:
   ```bash
   mysql -u root -p eventhive_db -e "UPDATE users SET role='organizer' WHERE email='you@example.com';"
   ```

6. **Run focused backend tests**
   ```bash
   cd backend && npm test
   ```

### Local payment verification checklist

Use a Mollie **test** key only in `backend/.env`; the old shared test key should be considered exposed and rotated. Never put `MOLLIE_API_KEY` in frontend variables or commit `.env`. For a real provider round-trip, set `PUBLIC_API_URL` to a public HTTPS origin that forwards to local port 5001, then:

1. Register/sign in, choose a Paris event, and create a booking.
2. Create the payment and scan the displayed **Payment QR** with another device or simulated scanner. Confirm it opens the exact Mollie checkout URL.
3. Complete the Mollie test payment. Mollie must reach `POST /api/payments/webhook`; the return page alone is not enough.
4. Confirm the status page changes to paid and that the ticket-entry QR appears only on the issued ticket.
5. Refresh/revisit the status page, resend the same webhook, and exercise pending, failed, cancelled, expired, invalid amount/currency/reference, and reversed-payment cases. Expected outcomes are no duplicate tickets, no false paid state, and one-time check-in.

If MySQL or a public HTTPS tunnel is unavailable, run the backend unit tests and mocked reconciliation tests; that verifies local state transitions but cannot prove Mollie delivery or merchant-enabled payment methods.

For production, use HTTPS for both the frontend and `PUBLIC_API_URL`, a Mollie
live key only in the production backend environment, and configure/enable Apple
Pay and card payments in the Mollie website profile. Mollie hosted checkout
shows Apple Pay where eligible; it does not guarantee a native Apple Pay sheet
on every device. Localhost is not a valid webhook target.

---

## 🔐 Security & Functional Highlights

This project focuses on secure and reliable event management by implementing:

- **✅ Role Injection Protection**: Prevents users from self-assigning restricted roles such as admin or payment manager.
- **✅ Ticket Price Integrity**: Ticket prices are calculated from the database, never trusted from the browser.
- **✅ Seat Availability Control**: Booking reservations and inventory changes run under a database transaction and row lock.
- **✅ Event Moderation Workflow**: Events must be approved before appearing publicly on the platform.
- **✅ Venue Verification**: Venue owners can request verification, and inspectors/admins can approve verified badges.
- **✅ Payment confirmation**: Mollie webhooks trigger authoritative payment lookup, amount/currency/reference checks, and idempotent ticket issuance.
- **✅ Entry validation**: A conditional database update prevents a ticket from being checked in more than once.

---

## 📌 Main Modules

- **Authentication Module**: Register, login, JWT sessions, protected routes.
- **Event Management Module**: Create, update, publish, approve, and reject events.
- **Venue Management Module**: Venue listing, availability management, and verification.
- **Ticket Booking Module**: Standard-ticket quantity selection, inventory reservation, booking history, and individual QR tickets.
- **Payment Module**: Mollie hosted checkout, webhook-driven lifecycle, and organiser payment/QR summaries.
- **Entry Module**: Camera QR scanning with manual-reference fallback for authorised organisers.
- **Admin Dashboard**: Analytics, user management, event moderation, and system overview.

---

## Payment and ticket API

- `POST /api/bookings` — authenticate and reserve available tickets.
- `POST /api/payments` — create or reuse an idempotent Mollie hosted checkout.
- `POST /api/payments/webhook` — retrieve and verify the authoritative Mollie payment.
- `GET /api/payments/status/:bookingReference` — authenticated booking status.
- `GET /api/tickets/my-tickets` and `GET /api/tickets/:ticketReference` — owned tickets.
- `POST /api/tickets/check-in` — organizer/admin one-time ticket validation.
- `POST /api/events/:id/qr-visit` — record an event QR visit.
- `GET /api/events/organizer/dashboard` — organizer-scoped payment and QR analytics.

---

<p align="center">Made with ❤️ for smarter event experiences</p>

## Current integration boundaries

- Each event currently has one **Standard** ticket price because the existing
  event schema has a single `ticketPrice`; multiple categories and tax/service
  fee configuration are not yet represented.
- Refund and chargeback statuses received from Mollie invalidate ticket
  eligibility while preserving check-in timestamps. This implementation does
  not initiate refunds or send email notifications.
- QR analytics are aggregate visit and booking counts, without date-range or
  ticket-category filters.
- A public HTTPS webhook is required for end-to-end payment confirmation.
  Apple Pay availability also depends on Mollie merchant activation and
  shopper/device eligibility.

## Repository

This EventHive project is maintained in `chohanreddy/paymentgateway`.
