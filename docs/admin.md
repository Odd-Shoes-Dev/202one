# Local studio admin

Start with [local setup](migrations.md). Sign in at [/admin](http://127.0.0.1:3000/admin). Use the dashboard to browse the schedule in East Africa Time. Bookings can be requested from /book or entered under New booking. Requests start pending. Search by client, email, service or booking code. Confirming a room reservation checks for overlapping confirmed or blocked sessions.

Open a booking to save private notes, confirm or cancel, mark a deposit or full payment after verifying receipt, and prepare a booking code email. Status changes do not send email. Cancelling a booking does not refund money.

Invoices use a stable number derived from the booking code. Each shows the saved quote, amounts paid and current balance. Open Print / Save PDF for a printable copy, or Email invoice for an editable plain text draft. Attach a saved PDF manually if needed. Cancelled bookings are excluded from outstanding balances.

Inbox receives local website enquiries, training requests, event requests and visitor feedback. Replies are available for submissions with a contact address. Anonymous feedback has no reply button. Enter the studio address as STUDIO_EMAIL in .env.local and restart when it is available. Select the same sender in your email client and read incoming mail there. Open mail app and Copy draft do not transmit mail or sync the mailbox.

When `RESEND_API_KEY` is configured, a new booking request also emails the admin at `STUDIO_EMAIL` (defaults to `info@blueoxkampus.com`) with the client's phone/WhatsApp/email and booking details, plus a link to `/admin/bookings/<id>` and a reminder to log in to change the booking status. Replying to that email does not change the booking status.

Pricing changes affect future quotes. The best current promotion applies to studio time only. Content controls featured videos and community events.

---

## Longer-term design notes

The following is the original roadmap. It includes features planned for later releases.

## Admin Section

## Purpose

The admin section gives the 202One team full control over bookings and the public-facing content of the landing page — without touching code or redeploying.

Access is restricted to authenticated admin users. Route: `/admin`.

---

## Sections

### 1. Booking Management (`/admin/bookings`)

The primary view. Every booking flows through here.

**Calendar view**
- Visual grid of all slots: available, pending, confirmed, blocked
- Click a slot to see booking details or block it manually

**List view**
- Filter by status (pending / confirmed / completed / cancelled / failed)
- Filter by date range or service type (Space / Session / Production)
- Search by artist name or contact

**Booking detail**
- Artist name, contact, service type, date/time, duration
- Payment status (reservation paid / full payment / outstanding)
- Notes from the booking form
- Actions: Confirm, Cancel, Reschedule, Add note

**Manual controls**
- Block a slot (maintenance, private hold, admin reservation)
- Override payment status if payment was received outside the system

---

### 2. Content Management (`/admin/content`)

Controls what appears on the landing page. Changes go live immediately.

**Featured Session** (Sessions section on landing page)
- Title, artist name, description
- Video embed URL or upload
- Toggle: show / hide

**Upcoming Events** (Community section)
- Create, edit, delete events
- Fields: date, name, description, type (free / ticketed), RSVP link
- Toggle: show / hide individual events
- Events are also bookable/RSVP-able slots connected to the booking system

**Hero Text**
- Subheading below "Create here."
- The verb list (Rehearse · Record · Produce · Perform) — can add/remove verbs
- Mission statement (bottom of hero)

**Community Tags**
- The pill tags in the Community section (Open Studio Nights, Poet Nights, etc.)
- Add, remove, reorder

---

### 3. Pricing & Promotions (`/admin/pricing`)

**Base Rates**
- Edit rate for each tier: Space / Session / Production
- Edit the reservation fee (currently UGX 10,000)
- Changes apply to all future bookings immediately

**Active Promotions**
- Create a promotion: name, discount type (% or fixed amount), value, applicable tiers
- Set start and end date — promotion auto-expires
- A visible badge/label appears on the landing page while the promotion is active (e.g. "STUDENT DISCOUNT — OCT ONLY")
- Multiple promotions can be active simultaneously; the booking flow applies the best match

**Pricing Notes**
- The small note under each price card ("Tentative — subject to confirmation", "From — custom quote for full projects")
- Editable per tier

---

### 4. Sessions (`/admin/sessions`)

Manage the 202One Sessions series (the live recording content).

- Add a new session: title, artist, description, video URL, date recorded
- Set the featured session (which one shows on the landing page)
- Archive old sessions (hidden from landing page, kept in record)

---

## How Admin Connects to the Booking System

The admin section does not bypass the booking system — it works through the same service layer:

- Confirming a booking → calls `bookingService.updateStatus('confirmed')` → triggers email notification
- Blocking a slot → creates a booking with status `blocked` (same DB table, different type)
- Adding a promo → writes to the promotions table → booking flow reads it on next request
- Adding an event → creates an event record → landing page reads it, booking system exposes it as a bookable slot

---

## Auth

Admin routes (`/admin/*`) are protected. A non-authenticated request redirects to `/admin/login`.

Auth provider is TBD — decision deferred until the adapter layer is in place. The auth adapter will follow the same interface pattern as DB/email/payment.

Only one role for now: **admin**. Multi-role (e.g. engineer, manager) can be added later without structural changes.
