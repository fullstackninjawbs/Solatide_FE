# Changelog

All notable changes to the Solatide store (backend + admin hub + storefront).
The Server and Client repos are released **together with the same version number**; this file is
kept identical in both.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) ·
Versions: [Semantic Versioning](https://semver.org/) — `MAJOR.MINOR.PATCH`

- **PATCH** (1.5.0 → 1.5.1): bug fixes only
- **MINOR** (1.5.0 → 1.6.0): new features, nothing breaks
- **MAJOR** (1.x → 2.0.0): breaking change (e.g. data migration required, removed feature/API)

---

## How to release

Do this in **both** repos (Server and Client), on the branch being deployed (normally `main`):

1. Move the items from **Unreleased** into a new version section below, with today's date.
2. Bump the version (updates `package.json` + `package-lock.json`; no commit, no tag):
   ```bash
   npm version minor --no-git-tag-version   # or: patch / major
   ```
3. Copy the updated `CHANGELOG.md` to the other repo, so both match.
4. Commit, then tag the exact commit that is deployed and push the tag:
   ```bash
   git commit -am "release: v1.6.0"
   git tag -a v1.6.0 -m "v1.6.0 – <one-line summary>"
   git push && git push origin v1.6.0
   ```
5. Deploy. Check the live version: the server logs `Solatide API v<version> (<commit>)` at startup,
   and a logged-in admin can open `/api/admin/version`.
6. Send the client the new section of this file as the release note.

Handy:
```bash
git tag --sort=-creatordate | head      # releases, newest first
git diff v1.5.0 v1.6.0 --stat           # what changed between two releases
git checkout v1.5.0                     # exactly what was live in 1.5.0 (e.g. to roll back)
```
If the server folder is not a git checkout, set `APP_COMMIT=<commit>` in the deploy so the
commit is still shown.

---

## [Unreleased]

---

## [1.9.0] — 2026-12-11

Analytics Milestone 6 (branch `feat/analytics-m6`): editable policy pages, cancellation emails,
consistency fixes.

### Added
- Dashboard → Live Customer Activity: **"Right now"** flow, requested by the client (it was part
  of the removed "Live Store View"). Shows the visitors online now by what they are doing at
  this moment: **Browsing → In cart → Checking out → Ordered**, with the share of each. Each
  online visitor is counted once, by their **latest action** (not the furthest step of the visit):
  someone who started checkout and then went back to the product pages counts as Browsing again,
  and moves back to Checking out if they return to checkout. The four numbers always add up to
  "Online now". Steps: Ordered = just placed an order / sent an order request, or on the thank-you /
  bank details / order page after ordering this visit; Checking out = on the checkout page; In cart =
  latest action changed the cart and the cart drawer is still open (closing the drawer, by the X,
  clicking outside or "continue shopping", puts them back to Browsing on the same page, until their
  next cart action); Browsing = anything else. The storefront sends a small "cart closed" signal for
  this (with any actions still waiting, so it always arrives after them); it is not a recorded
  action, so the visitor cards, activity feed and visitor panel are unchanged. A storefront rebuild
  is needed for the signal to reach visitors. Updates live with
  every action and heartbeat (no refresh); a visitor who closes the tab leaves both at once.
  (An order counted as Ordered can still be awaiting its bank transfer.) The live snapshot (`GET /api/admin/analytics/live/visitors`) now also returns
  `flow`, and each visitor card and open visit a `step` (what they are doing now) and an `outcome`
  (how far the visit got, unchanged rule used by the visitor panel).
  Styling: each step has its own colour (soft tint and a coloured line on top once someone is at
  that step), a "% of online" badge, a number that pops when it changes, and arrows between the
  steps; empty steps are greyed out; a pulsing dot next to "Right now" while anyone is online. On
  phones the icon sits above the step name so names are never cut off.

- **Order cancellation email (manual only)**, requested by the client. Sent only when an admin
  chooses to; orders cancelled automatically for overdue payment still send no email.
  - Order page: a **"Send cancellation email"** button on cancelled orders (asks first; after sending
    it reads "Cancellation email sent · Resend" and warns before sending again).
  - **Tick box "Email the customer that this order was cancelled"** (unticked by default) when
    cancelling an unpaid order ("Cancel & release stock") and when deleting an unpaid bank transfer /
    PayID or manual order from the Orders list (deleting those cancels them). Bulk delete is unchanged
    (no email).
  - The email has fixed wording in the store's email style: the order number, "no payment is due",
    an invitation to order again, and the order summary (products, quantities, shipping, total).
  - **Delivery timeline** on the order: "Cancellation email to … is being sent (requested by …)"
    straight away, then "Cancellation email delivered to the email service for …" once the email
    service (Brevo) accepts it (the order page refreshes itself a few seconds later). If every retry
    fails (about 30 minutes), "Cancellation email to … could not be delivered: <plain reason>. Use
    "Send cancellation email" to try again." is added and the button goes back to "Send cancellation
    email". If the email can't even be queued, the cancel still goes through and the admin is told.
    "Delivered" means accepted by the email service; a later bounce (e.g. a mistyped address) is not
    visible in the Hub. Only the cancellation email is tracked this way; other emails are unchanged.
  - New staff endpoint `POST /api/admin/order/:id/send-cancellation` (cancelled orders only);
    `PATCH /api/admin/order/:id/status` and `DELETE /api/admin/order/:id/soft-delete` accept an
    optional `notifyCustomer` flag; orders record `cancellationEmailSentAt`.
  - "Send cancellation email" can be used once per order per minute (claimed atomically in the
    database, so double clicks or two requests at once send one email); otherwise the admin sees
    "Please wait a minute…" (429). Protects the customer's inbox and the email quota.
- **Editable policy pages**, requested by the client. Hub → Content → **Policy pages** lists the
  four footer pages (Terms of Services, Shipping Policy, Returns & Refunds, Privacy Policy) and
  shows whether each one was edited and when / by whom. In each page staff can edit the title,
  the intro text, the highlighted notice box (e.g. "Disclaimer:") and the sections: heading,
  an optional shorter name for the "On this page" box, and the text (bold, lists, links,
  sub-headings, "Highlighted" lines like "Important:"). Sections can be added, removed and
  reordered; the "On this page" box and its numbers follow automatically. "Restore original
  wording" refills the editor with the launch wording (nothing changes on the site until Save).
  - **Layout unchanged**: same web addresses, same header, same sticky "On this page" box with the
    current section highlighted, same styles; both existing looks kept (Terms / Returns and
    Shipping / Privacy). Until a page is saved in the Hub, the site shows exactly the current
    wording (built into the storefront, `Client/src/data/policyPages.js`).
  - Saving rebuilds the storefront, so the change is in the prerendered page within a few minutes;
    saving with no changes does nothing. Text is cleaned on save, stricter than CMS pages: only
    simple formatting is kept (no scripts, unsafe links, images, tables, classes or inline styles,
    so saved text cannot overlay or restyle the storefront).
    Existing section links (`/pages/terms-of-services#customs` etc.) keep working.
  - New endpoints: public `GET /api/v1/content/policies/:key` (content `null` = built-in wording);
    staff `GET /api/admin/content/policies`, `GET|PUT /api/admin/content/policies/:key`
    (content roles). New collection `policypages` (one document per page, created on first save).

### Fixed
- Server error log filled with a Mongoose warning ("the `new` option for `findOneAndUpdate()` is
  deprecated") on every storefront tracking batch under Mongoose 9. Visitor tracking now uses the
  equivalent `returnDocument: 'before'` option. No change in behaviour.
- Storefront cart showed **old prices** after a price was changed in the admin (the cart remembers
  prices in the browser), so the cart and checkout total could differ from what the order then
  charged. The order itself was always priced from the database, so no one was charged a wrong
  price. The cart now checks its items with the store when the site loads with a saved cart, when
  the cart opens (at most every 15 s) and when the checkout page opens: prices are updated, a
  quantity above the stock left is lowered, and items that can no longer be bought (unpublished,
  deleted, out of stock) are removed. A short notice tells the customer what changed ("Your cart has
  been updated…"). Orders are still re-priced by the server when placed. New public endpoint
  `POST /api/checkout/cart-check` (same price / variant / stock rules as placing an order; read-only;
  public rate limit). Needs a storefront rebuild.
- Analytics page → Orders by status: when hovering the ring, the pop-up with the status and count
  showed behind the total in the middle. It now always shows on top, on a solid background.
- Admin Dashboard: while the page was loading, a second scrollbar appeared on the right of the window
  (next to the dashboard's own). The hidden "Loading…" text read out by screen readers inside each
  grey placeholder was positioned against the whole page, so a placeholder low on the dashboard made
  the page taller than the window. It now stays inside its placeholder; one scrollbar only.

### Removed
- 7 unused staff analytics endpoints (nothing in the Hub or storefront called them any more):
  `GET /api/admin/analytics/orders/summary`, `/orders/by-day`, `/orders/by-status`,
  `/revenue/by-product`, `/customers/top` (the first Analytics page, replaced by `/reports`),
  `/overview` (the removed "Live Store View") and `/live/visitors/:sessionId` (replaced by the
  visitor panel's `/live/visitors/:sessionId/profile`), with their 7 helpers in the Client
  `api.js`. Some of them counted revenue by order date, so they would not have matched the
  dashboard. No change for users; less code to maintain and secure.

---

## [1.8.0] — 2026-12-07

Analytics Milestone 4: dashboard, Melbourne date filter, conversion funnel, abandoned checkouts and
the redesigned Analytics page; plus the visitor location fix (iCloud Private Relay) and admin user form fixes.

### Added
- **Dashboard (M4): store performance** at the top of the admin home page, replacing the old cards
  (which used the server's clock and "This Week / This Month / Year to Date"):
  - Date filter: Today, Yesterday, 7 days, 30 days, Custom, all in **Melbourne time** (daylight
    saving aware). A range that ends now is compared with the previous period up to the same
    time (e.g. today until 10:15 am vs yesterday until 10:15 am).
  - Cards with trend line and % change: **Sessions**, **Revenue** (confirmed payments minus refunds,
    on the day the payment was confirmed), **Orders placed** (paid or awaiting payment) and
    **Average order value** (revenue ÷ orders paid; fully refunded orders not counted).
  - **Conversion funnel**: Browsing → Viewed a product → Added to cart → Checkout started →
    Purchase, with % of visits, step conversion ("56% of browsing") and drop-off between steps; a
    purchase counts once payment is
    confirmed, even after the visit ended. **Conversion rate**, with its change in percentage points;
    for a fair comparison the previous period only counts payments made within the same time after
    its end (bank transfers are paid hours or days later).
  - **Top visitor locations**: sessions by country with flag and share.
  - **Abandoned checkouts** card (count and cart value): checkout started and details entered, but
    no order or order request within **30 minutes** (confirmed by the client; the same time the live
    views and visitor panel use; `ANALYTICS_ABANDONED_MINUTES` overrides it for the card only). Not
    abandoned if the same browser or the same email placed an order / sent a request later (any
    device; email matched regardless of capitals, in either of the order's email fields). Bank transfer / PayID orders awaiting payment are
    shown separately, never abandoned.
  - The numbers always match the range last chosen (a slow answer for an earlier choice is ignored);
    choosing Custom keeps the current numbers until Apply.
  - Staff endpoint `GET /api/admin/analytics/dashboard` (cached 30 s, or 5 min for past ranges).
  - Even layout: the four cards share one structure (value, change badge, comparison, full-width
    trend line) so they line up exactly; the funnel and the right column (abandoned checkouts +
    locations) always end at the same height, with no gap; one compact line per country; card
    headers with icons; tidy on narrow screens and phones.

### Changed
- Admin home page (Dashboard): instead of a spinner until everything is ready, the page opens at
  once and each section (performance cards, funnel, abandoned checkouts, locations, live activity,
  stock warnings, recent orders, new customers) shows grey placeholders in its own shape until its
  data arrives. The sections now load at the same time, so the page is ready sooner.
- **Analytics page redesigned** to match the dashboard, and its numbers now follow the same rules:
  - The "Live Store View" section was removed (approved by the client): it repeated what the
    dashboard shows (funnel, visitor locations, visitors online, abandoned checkouts). The page also
    no longer reloads hidden live data every minute.
  - Same date filter as the dashboard: Today, Yesterday, 7 days, 30 days (default), Custom, in
    **Melbourne time**, compared with the previous period up to the same time. (It was "Last 7 /
    30 days / This month" in the server's clock, and days were grouped in UTC, so a late-evening
    Melbourne order could land on the next day.)
  - **Revenue is now counted on the day the payment was confirmed**, minus refunds, exactly like
    the dashboard (it used the order date, so the same week could show different revenue on the
    two pages; an order placed before the range but paid in it now counts in the range).
  - Cards with % change: Revenue, Orders paid (with orders placed), Average order value (fully
    refunded orders not counted, as on the dashboard; it counted them before), Refunds (amount,
    fully / partly refunded).
  - Revenue over time (by day, or by hour for one day), Orders by status (orders placed in the
    period, with plain-language statuses such as "Awaiting payment"), Top products (quantity sold,
    orders, sales) and Top customers (one row per email regardless of capitals, revenue after
    refunds). Amounts in AUD (the page showed US-style "$" formatting before); ties listed A–Z.
  - Grey placeholders while loading; tidy on phones.
  - Every number on the dashboard and the Analytics page was checked against an independent
    calculation from the raw records (13 date ranges, including both daylight saving days and
    late-evening payments). Fixed during that check: Top customers left out an order whose main
    email field was blank but whose older email field was filled in.
  - Staff endpoint `GET /api/admin/analytics/reports` (cached 30 s, or 5 min for past ranges). The
    old report endpoints are unchanged (no longer used by the admin hub).
- Dashboard and Analytics page: gentle animations — cards fade in, trend lines draw in from the
  left, funnel / location / top-list bars grow, and the charts and status ring animate. Switched off
  for anyone whose device asks for reduced motion.
- The unused "Abandoned checkouts" page (dropped by the client; the card is on the dashboard) was
  removed from the admin hub. An old link to it now opens the dashboard instead of an empty order
  page.
- Cross-screen check: live visitor cards, "online now", visitor panel, activity feed and the Orders
  list date filter were compared with the raw records and with the dashboard (779 checks). They
  agree: e.g. the Orders list for the same Melbourne days shows the same count as "Orders placed".

### Fixed
- Admin hub messages (e.g. "Password must be at least 10 characters long") appeared behind open
  pop-ups, so an error while editing an admin user could not be read. Messages now always show on
  top.
- Settings → Admin Users (add / edit): each problem is shown in red under its field when saving
  (missing name, invalid email, password too short, email already in use); other errors show inside
  the pop-up. The form now asks for at least 10 characters, the same as the server (it allowed 6, so
  a 6–9 character password was only rejected after saving), with an "At least 10 characters" hint.
- Visitor panel → Previous sessions: a visit with many orders (e.g. 7) listed every order number on one
  line and squeezed the date and details into a narrow column. Now up to 3 order numbers are shown
  as small labels, then "+N more" (all of them on hover).
- Visitor location: iPhone visitors using Apple iCloud Private Relay could show in the wrong
  country (e.g. a visitor in Melbourne shown as Pago Pago, American Samoa). The free location
  database gives whole blocks of Apple relay addresses one location; Apple publishes the exact
  location of each relay address. The server now keeps a copy of Apple's list (downloaded on first
  use and daily at 04:15) and uses it first. As a second check, if the location database's country
  contradicts the visitor's device time zone (VPNs, other relays), the time zone's country is used
  (shown as "approximate"). Applies to live view, the visitor panel, orders and future reports;
  visits recorded before the update keep their old location. No visitor IP is stored or sent out.

---

## [1.7.0] — 2026-12-02

Address check fixes and the unit number reminder at checkout.

### Added
- Order page: "Possible missing unit number" note when Google places the address on one unit of a
  building with several units (apartments, towers) and no unit number was entered. A hint only; it
  never blocks a shipping label. (Google does not report missing unit numbers for Australian
  addresses directly, so this cannot catch every case.)
- Checkout (Order Request and Bank Transfer): the second address box is now "Apartment, unit, suite,
  etc. (optional)" with the hint "Live in an apartment or unit? Please include your unit number.",
  so customers are reminded to add their unit number (Google confirmed order SLT4456187B as a house,
  so no address check could have caught it). Needs a storefront rebuild.

### Fixed
- Address check: an address with two different suburbs or postcodes (e.g. "Kelmscott 6111" in the
  street line and "Armadale 6112" in the suburb fields, order SLT1769508B) offered a one-click
  "Suggested fix" that put the leftover suburb in as an extra address line. Conflicting addresses,
  and addresses where Google changed the suburb, are now flagged for manual review with a clear
  message and no one-click fix. A one-click fix is only offered when Google's answer is clean
  (e.g. only the postcode is wrong); spelling differences like "Court"/"Ct" or "Western
  Australia"/"WA" no longer count as corrections.
- Address check no longer writes customers' addresses to the server log.

---

## [1.6.0] — 2026-11-27

Branch `fix/admin-critical-bugs` (1.5.0 + Analytics Milestone 3 + admin fixes).

### Added
- **Visitor panel (M3)** — Journey, Current cart, Previous sessions and Visitor details tabs;
  switch visitors inside the panel; one card per visitor.
- **Storefront updates card** (Settings → Store) — website rebuild status, "Rebuild now" button;
  admins are emailed when a rebuild fails (max once an hour) and when it works again.
- "Make this the current batch" option on batches.
- "Cancel & release stock" for unpaid manual orders.
- **Order Request checkout is now fully tracked** (the live checkout mode): checkout steps
  (Information / Shipping) and errors are recorded; a sent request shows as "Order request sent"
  (with its REQ reference) on the live card, feed and visitor panel; the visitor is named; the cart
  shows as emptied; the checkout is closed as submitted, so it is never counted as abandoned. The
  order the admin creates from a request joins that visit, so "Payment confirmed" appears there too.
- Visitor panel → Visitor details: visit (session) ID, referrer, UTM tags and ad click type, and a
  "View customer" link when the visitor's email matches a customer record.

### Changed
- Product page QC "Test Summary": equal-size cards; long results end with "…" and show in full on
  hover/tap.
- Imported reviews and CMS page changes always refresh the website; returned stock only rebuilds
  the website when a sold-out item comes back in stock.

### Fixed
- Order page "Refund Full Amount" failed for every order.
- Editing a customer's name/email/phone on an order was not saved.
- Saving a product could overwrite live stock with the number from when the page was opened.
- Editing a batch (or removing its COA) made it the product's current batch.
- FAQ "hidden" questions became visible again after saving.
- Cancelling/deleting an unpaid manual order did not return its stock.
- Banned customers could still check out / send order requests.

---

## [1.5.0] — 2026-11-26

Branch `feat/starshipit-duplicate-alert` (built on 1.4.0).

### Added
- **Duplicate shipping-label alert** — order page warning, admin email and a daily check when
  Starshipit shows a second label or tracking number for an order; "Mark as resolved".
- Live view: a visit that opens an order's payment link in another browser (e.g. from the payment
  email) now shows the customer's name — linked by the order's secret link, never by guessing; the
  order is not counted twice.
- Analytics: visits from our emails show source **"Email"** (links in payment, reminder, order
  confirmation, shipping, welcome and abandoned-checkout emails carry UTM tags).
- Running version available to staff at `GET /api/admin/version` (not shown in the UI).

### Changed
- Live view: visitors in the Google app's built-in browser show as **"Google app"** (was "Safari").
- "Active now": heartbeat every 15 s (was 30 s) and active window 40 s (was 75 s), so a closed tab
  whose "left" signal never arrived turns inactive about twice as fast.
  `ANALYTICS_ACTIVE_SECONDS` default is now 40 — check the live `.env` does not still set 75.

### Fixed
- A closed tab could keep showing "Active now" because requests sent as the tab closed were handled
  out of order; a visitor returning to the tab could likewise be marked as gone.
- Label purchase: Starshipit "label already generated elsewhere" (MyPost 51015) is reported clearly
  and never retried.
- Review verification email logo was loaded from imgur; now Solatide's own image.

---

## [1.4.0] — replaced by 1.5.0

First versioned release: everything live before versioning started.

- M1 tracking foundation (visitors, sessions, checkout tracking, location by IP).
- M2 live view (visitor cards, All activity feed, slide-in visitor panel) and Live Store View.
- Bank transfer / PayID and Order Request checkout; TagadaPay removed.
- Orders, Starshipit shipping labels and tracking, products, batches/COAs, collections, discounts,
  customers, CMS pages, FAQs, homepage editor, redirects, reviews, admin users and settings.
