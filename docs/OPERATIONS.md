# Operations

## Owner hosting and the retained B41 deployment

The owner deployment is Railway project `bace3102-d5f0-4bb0-a72d-38ee6a070049` (`SKINSTINCT-WEBSITE`), environment `1062f9b4-38b9-4eed-b339-04db576dace4`, service `9a68a02e-dffe-4551-92f0-bed675859609`. Canonical origin: https://skinstinct.lv . Technical origin: https://skinstinct-production-b63b.up.railway.app . Its dedicated volume `7c564afc-3faa-4c14-8336-f67fd030a142` is mounted at `/data`. GitHub source is `ethnoh/skinstinct`, branch `main`.

The former B41 deployment remains running at https://skinstinct-production.up.railway.app in project `6a94610d-2e1c-4aed-b0d9-764b4efa1575`, environment `5f7b57c6-b29e-4eb5-a88c-cf1d53ffb00f`, service `9299dc12-f714-44cd-8260-87a853f9f518`, volume `608a21aa-b2f9-4160-9567-27b4087c2d3f`. Edgar explicitly asked to retain it. Do not stop, delete, redirect or overwrite it during owner-site maintenance.

On 2026-10-20, a consistent SQLite online-backup snapshot copied the saved content, bookings, availability blocks and inquiries into the owner project. Existing administrator authentication was retained without publishing credentials. Temporary admin sessions and rate limits were excluded. Uploaded-file metadata was checked; no user-uploaded files existed at the copy time, and repository images ship with the build. Private migration files stay in ignored `.data/` storage and outside Git/Docker context.

The two deployments use independent databases after this copy. Later bookings, inquiries and admin edits do not propagate between them. Existing browser cookies are scoped to the old domain; customers can recover a copied appointment on the new domain with its original booking code and contact. A future final cutover must reconcile any newer records on the B41 copy before it is retired.

Always pass explicit owner project, environment and service IDs to Railway CLI operations. Local linking can point to the B41 project in older checkouts. Never copy Railway-provided project/domain variables from the old deployment; `SITE_URL` must use the owner origin.

## Custom domain and DNS

Domain registration stays at NIC.LV. Cloudflare manages the `skinstinct.lv` DNS zone in Edgar's existing account, zone ID `2eb855748022944a6b147e0e036882f2`, on the Free plan. On 2026-11-08, Edgar configured the assigned nameservers at NIC.LV:

- `armando.ns.cloudflare.com`
- `meera.ns.cloudflare.com`

Both custom domains are attached to the owner Railway service on port 8080:

| Type | Name | Target |
| --- | --- | --- |
| CNAME | `skinstinct.lv` | `qsawvu7e.up.railway.app` |
| CNAME | `www.skinstinct.lv` | `uvv0ol1i.up.railway.app` |
| TXT | `_railway-verify.skinstinct.lv` | Ownership value from `railway domain status skinstinct.lv --json` |
| TXT | `_railway-verify.www.skinstinct.lv` | Ownership value from `railway domain status www.skinstinct.lv --json` |

The CNAME records use DNS-only mode. Cloudflare flattens the apex CNAME; Railway terminates HTTPS and renews certificates. Do not pin a resolved Railway IP in an A record. Keep the ownership TXT records in place. `SITE_URL=https://skinstinct.lv` controls canonical URLs, sitemap links and structured data. Next.js redirects only `www.skinstinct.lv` to the canonical HTTPS origin using status 308, preserving paths and query parameters. Other hosts keep their existing routing.

The scoped Cloudflare token has DNS Edit and Zone Read for this zone only. Its Windows current-user DPAPI-encrypted copy is outside the repository at `C:\Users\ME\.codex\integrations\cloudflare\skinstinct-dns-token.dpapi`. Never print the token or copy it into project files, documentation or logs. The temporary `api.txt` import was deleted; Git and Docker explicitly exclude that filename.

To verify a cutover, check the public NS and A/CNAME answers, Cloudflare zone activation, Railway domain ownership and certificate status, both HTTPS hostnames, the `www` redirect, and canonical/sitemap URLs. A domain appearing as ACTIVE in Railway's domain list only confirms configuration synchronization; DNS ownership and certificate issuance must be checked separately.

## Routes

- `/`, `/en`, `/ru`: public site, Latvian by default, English second and Russian third.
- `/articles`, `/en/articles`, `/ru/articles`: published journal.
- `/articles/:slug`, `/en/articles/:slug`, `/ru/articles/:slug`: published articles only.
- `/account`, `/en/account`, `/ru/account`: private browser-bound booking history and code lookup.
- `/privacy`, `/en/privacy`, `/ru/privacy`: privacy and essential-cookie information.
- `/admin`: password-protected owner workspace with a Latvian-only interface and LV/EN/RU content editors.
- `/sitemap.xml`, `/robots.txt`, `/llms.txt`: discovery metadata, excluding private routes.
- `/api/health`: readiness and database connectivity check.

## Persistence

The single SQLite database is `/data/skinstinct.db` in production. Uploads are `/data/uploads`. WAL journaling and a five-second busy timeout are enabled. Booking writes use an immediate transaction with availability rechecked inside it. Do not run multiple application replicas with separate databases.

Use Railway volume backups and verify a restore plan before real customer onboarding. Do not copy raw customer data into Git, project notes, chat or external tools. Use metadata-only diagnostics where possible. Avoid redeploying without the persistent volume attached.

## Authentication

Admin login uses an initial salted scrypt hash from Railway configuration. Later password changes are stored as salted hashes in the database and override the initial hash. Sessions are random tokens, only their SHA-256 hashes are stored, and browser cookies are HttpOnly, SameSite=Lax and Secure in production. Sessions last 12 hours.

The initial password is generated locally and saved outside Git with Windows user encryption. The owner can explicitly run `scripts/Open-Admin.ps1` to open the site and paste it. Never print a password or an auth/session file in tools, logs or chat. After changing the password, save it in the owner's password manager.

Customers get a private browser cookie and a random booking code shown once. Code lookup also requires the original contact. Calendar export and cancellation require ownership. Phone/email alone is not an account login.

All writes require a matching browser Origin. Public forms and login have database-backed rate limits. Input and uploads are size-bounded while streaming. Uploaded images are decoded and re-encoded to WebP, with generated filenames and fixed storage paths. Raw HTML is never accepted for published article bodies.

## Scheduling

Authenticated manual bookings may use any otherwise free time in the selected day, including outside weekly hours, closed days, public holidays and explicit public-calendar blocks. They still obey the booking date horizon, cannot start in the past, must finish within that day, and must not overlap any non-cancelled appointment or its configured buffer. This override is server-side administrator-only; public availability continues to enforce opening hours, holidays, closures and the one-hour lead time. A manual booking does not extend public opening hours or remove closure blocks.

All bookings use Europe/Riga, including daylight saving transitions. New requests may be placed up to 90 days ahead, at least one hour before start, with visits beginning 2026-12-01. The owner-designated Skaistumnica profile supplies the weekly hours: Monday/Wednesday 09:00–17:30, Tuesday/Thursday 09:00–18:00, Friday 09:00–15:00; Saturday and Sunday closed. One-time hours migration updates existing saved settings; later owner edits remain authoritative. Standalone diagnostics take 30 minutes but are not bookable until the owner enables them. Mesotherapy and biorevitalisation reserve 60 minutes. Duration ranges reserve their upper bound. A 30-minute buffer separates new appointments, including exact boundary slots after 40-minute procedures. The owner increased it on 2026-12-04 for December and January, with no automatic January reset. The one-time settings migration does not move or cancel existing bookings; already-booked 15-minute gaps remain. Both public and administrator-created new bookings enforce the current buffer.

The admin calendar can open a single extra date (such as a Saturday) through opening_days without enabling every Saturday. Removing the override restores the weekly schedule. Public holidays remain unavailable even with a stored opening override. Recurring Latvian holidays include Easter-related dates and observed May 4 / November 18 days; future extraordinary holidays or festival dates require an explicit calendar update when announced. Existing appointments are retained when working hours or closures change.

Pending and confirmed visits both occupy time. Cancelled visits release it. Restoring a cancelled visit checks for conflicts again. Single-day blocks close additional time without silently cancelling existing clients. Customer cancellation is allowed until 24 hours before start by default; the owner may change this window.

## Integrations

The introductory treatment is an additional booking choice: 60–90 minutes displayed, 90 minutes reserved, with skin assessment and a treatment selected from the catalogue during the visit. Its price is deliberately null, not zero: the agreed price follows the selected procedure, including the date-based introductory offer where applicable. A separate one-time migration adds this choice without replacing existing services or subsequent owner edits.

There is no Google OAuth/Calendar sync, mail transport, SMS gateway or online payment configured. New bookings are now confirmed automatically, while older pending requests retain their status. Optional WhatsApp Cloud API confirmations and 24-hour reminders use a persistent outbox, explicit per-booking opt-in, a 30-second worker and signed delivery webhooks; the YCloud coexistence sender is implemented and credentials are saved on the owner service, but sending remains disabled pending account/template verification and an owner delivery test. On 2026-12-04 the saved key returned empty phone-number and template lists. See [WhatsApp setup and operations](WHATSAPP.md). iCalendar download is available. A future Google integration should use a separate provider module, verified delegated authorization and explicit reconciliation of calendar conflicts.

## Release checks

The price catalogue is transcribed from the owner's `Izdruka ar logo,cenulapa,vizītkarte/Cenrādis mazāk izplūdis fons.png`. `/prices` is a live HTML price list, including print styles for vector-text PDF output through the browser. The same saved services supply the homepage, price page and appointment selector; no separate static price image can drift from booking prices. `priceMax` represents an actual price range, not a fixed starting price. `durationMin` is the displayed minimum; `duration` is the full time reserved by availability and booking checks.

The one-time price release preserves old service records as inactive entries for historical references, updates the diagnostic entry and adds the new catalogue. Later admin changes, inactive states and deletions remain authoritative. Existing booking records are retained. Custom uploaded diagnostic images and unrelated settings are retained. Additive nullable quote columns keep the server-calculated price range for new appointments; historical rows remain unpriced. A 10 EUR introductory discount applies by visit date from 2026-12-01 through 2026-12-31, with standard prices from January. The same pure pricing rule supplies the catalogue and booking quote. No client-supplied price is trusted.

The November 2026 journal release updates Next.js from 16.4.2 to the registry-recommended security patch 16.4.6 after the build command stopped with a security advisory. React versions are unchanged. The existing Sharp 0.34.5 high-severity audit finding remains a separate dependency maintenance item.

On this 4 GB Windows computer, use `SKINSTINCT_BUILD_CPUS=1`, `RAYON_NUM_THREADS=1`, `UV_THREADPOOL_SIZE=1` and `NODE_OPTIONS=--max-old-space-size=768 --use-system-ca` when building with limited free memory. The default build retains two workers on hosting. Run browser QA and integration tests after the build, with separate temporary data directories.

Appearance uses Cormorant Garamond headings and Manrope navigation/body text. Keep the portrait's image clipping inside `.portrait-image-frame`; the reveal container and caption must remain unmasked. Left/right reveals calculate their travel from the available viewport margin and honor reduced-motion settings.

The default theme is automatic. SunCalc calculates daily sunrise/sunset using Jekabpils city-centre coordinates (56.5, 25.86), not a studio address. Calendar dates and displayed times use Europe/Riga, including DST. The browser schedules the next solar transition and refreshes after midnight, focus and tab visibility changes. No external sunrise API or visitor geolocation is used.

The theme picker supports automatic, light and dark modes. Manual overrides persist in `skinstinct-theme-mode` and take precedence until automatic mode is selected again. The first-paint script applies the same solar logic before hydration. Previous `skinstinct-theme` values belong to the earlier manual-only control and are no longer used.

1. Inspect git status and preserve unrelated changes.
2. Run typecheck, production build and isolated integration tests.
3. Audit actual mobile viewports at 320/360/390/430px for document overflow, all three languages and both themes, open menu, booking states and fixed dock.
4. Push to GitHub main.
5. Verify Railway terminal success, matching commit and public HTTPS response.
6. Repeat mobile overflow and key-page checks on production. Never use synthetic production bookings that could hide real client data.
