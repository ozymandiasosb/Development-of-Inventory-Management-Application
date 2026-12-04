# IMS — offline LAN demo

## Quick start (Windows)
1. Install Node.js 22.13 or newer (prefer a current LTS) from https://nodejs.org before the expo. No npm install, MySQL, AWS or internet is needed after Node is installed.
2. Extract this ZIP. Double-click `START-IMS.bat`, or open a terminal in the extracted folder and run `npm start`.
3. On the host open http://localhost:3000. Keep the terminal and laptop running.
4. Connect other devices to the same trusted Wi-Fi/hotspot. Open the LAN URL printed in the terminal, e.g. http://192.168.1.5:3000. Use the actual address, not this example. If necessary run `ipconfig` and find the active adapter IPv4. Allow Node/port 3000 on Windows private networks only. Some hotspots or campus Wi-Fi isolate clients; use a different hotspot if needed. Do not port-forward to the internet.

## Demo accounts (fictional)
| Username | Password | Role |
|---|---|---|
| admin | Admin123! | Full access, settings and backups |
| cashier | Cashier123! | Inventory and billing edits; no settings changes |
| manager | Manager123! | Read-only monitoring |

Use separate devices or separate browser profiles/incognito sessions. The same browser profile shares a login cookie across tabs. Sign in on each device. These are intentionally public demo credentials, not production authentication.

## 5-minute demo
- Admin opens dashboard: 30 products, 3 suppliers, 4 locations, 5 example invoices, 12 count records. Charts include expired, near-expiry and safe products. Sample dates are relative to first startup.
- Cashier opens Billing/POS, chooses Wireless Mouse (48 units), adds 2 units and completes sale. Stock becomes 46 and invoice records the cashier.
- Manager dashboard updates within about 4 seconds. Open inventory or refresh shared data to verify 46 units.
- Admin adds a product and uses cycle counts to adjust its quantity; manager refreshes and verifies the new record. Try search, category management, supplier and location records.
- Open the same inventory page on two devices, change a product on one and attempt to save from the stale page on the other. The stale write is rejected; refresh before retrying. Refresh discards unsaved forms/cart.
- Settings: admin can change GST and low-stock threshold, export/import JSON and clear shared data. Clearing does not reseed automatically. To restore original demo, stop the server, move the entire `data` directory elsewhere, then restart. Keep the moved directory as backup.

## Architecture
Browser -> HTTP API on port 3000 -> Node.js HTTP server -> SQLite file (`data/ims.sqlite`). No direct database access from phones. SQLite is embedded in the server process; it is not a separate database server. The original pages and CSS are retained, except the account screen is now login. Shared state uses a revision-checked JSON snapshot stored in SQLite, not normalized relational tables. Invoice and stock changes, and count and stock changes, are committed together. Sessions are held in memory and expire after 8 hours or restart. Audit entries identify the account that committed each change.

## Tests and limitations
Run `npm test` to run isolated API tests (does not modify your live data). Tests cover login, sample data, shared stock/invoice writes, stale conflicts, role restrictions, negative stock rejection, audit, page serving and restart persistence. JavaScript syntax checked. Automated browser testing was attempted but Chromium navigation was blocked by the execution environment; manually test on the actual demo devices before the expo. Physical LAN connectivity has not been verified here. Existing browser localStorage is not automatically imported; use a compatible JSON backup if available. Demo uses HTTP, known passwords, basic validation and broad staff write access; not production-ready or suitable for real sensitive data. GST and sample prices are illustrative. Dashboard refreshes automatically; other pages refresh manually. No internet-facing deployment.
