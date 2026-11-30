# Concierge One — marketplace demo

Live: https://slkcommand.github.io/concierge-one/  ·  Classic single page: https://slkcommand.github.io/concierge-one/classic/

An Uber Eats–style demo: customers order from several local vendors (food, grocery, pharmacy, rides, errands),
vendors accept and dispatch orders, and a driver moves live on a map to the customer. English / Hebrew (RTL).

- **Roles:** use the Customer / Vendor switch at the top (or `?role=vendor`, `?lang=he`).
- **Auto-play:** when on, the vendor side advances orders by itself, so one phone can show the whole flow.
- **Two tabs:** open the page twice in the same browser (customer + vendor) and they stay in sync.
- **Install:** iPhone Safari → Share → Add to Home Screen. Android Chrome → ⋮ → Install app.

Demo only: everything is simulated in the browser (localStorage + BroadcastChannel). No payments, no card fields,
no real personal data. Map tiles: OpenStreetMap; route: public OSRM demo router with a fallback path.
