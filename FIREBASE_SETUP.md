# Firebase setup for Rigan booking/admin

The website code is connected to Firebase project `rigan-9d5cc`. The customer booking form, admin dashboard, quotation builder, public quote link and booking status workflow are already present in the repository. Firebase still needs the one-time console settings below before the system can be used safely in production.

## 1. Create Firestore and publish the repository rules

Firebase Console → Build → Firestore Database → Create database.

Use production mode. Then open Firestore → Rules and replace the editor contents with this repository's `firestore.rules` file, then click **Publish**.

The rules are intentionally designed so that:

- public visitors may create a new booking request only in the approved booking schema;
- public visitors cannot list or read booking records;
- only active admin accounts with `role = admin` may read or manage bookings and quotations;
- public quotation links can be opened only through their long random token;
- quotation acceptance can update only the small set of fields required for acceptance.

Important: changing `firestore.rules` in GitHub does **not** automatically publish those rules to Firebase. The rules must also be published in the Firebase Console unless a Firebase deployment workflow is added later.

### Website editing and quote defaults

After publishing the rules, sign in at `/admin/` and open **Website content and design**. Edit a homepage field or an experience, save a draft, then publish to update the public site. Clearing a field restores its bundled value. Experience photos accept HTTPS image URLs or existing paths under `/assets/images/` or `/photos/`. Staff should keep draft notes within the approved fields because publishing makes the saved website content public.

### Photo library and uploads

The editor now includes a photo picker for existing repository and catalog photos, plus a preview and restore-original button. Use these without changing Storage settings. Uploaded URLs become reusable when saved in the website draft or published overrides. Existing English experience descriptions, duration, location, group size, travel style, difficulty and season can also be edited; translated copy is maintained separately.

To enable direct photo upload from a phone or computer, open Firebase Console → Storage, create/verify the bucket in the project's plan, and publish the supplied `storage.rules` **after reviewing any existing Storage rules** (merge this media path into existing rules if other applications use the bucket). Enable the Firebase Storage rules' cross-service permission for Firestore access when prompted. The Storage rules restrict creation to active admins and JPEG/PNG/WebP files up to 5 MB. Photos are public media immediately upon upload; avoid uploading private or sensitive images. Uploaded paths are immutable, so old photo links remain valid. Check usage and billing in Firebase before enabling uploads. Test using an admin account and verify a public visitor cannot upload. No secret key is needed in the website.

**Quote payment defaults** stores an optional deposit percentage and payment instructions for staff. Enter the quote total, then use **Use payment defaults** to apply them. Customer payment is arranged through the approved method in their quotation, with status updated after receipt is verified. Online checkout requires a provider account and server-side payment confirmation.

## 2. Enable admin authentication

Firebase Console → Build → Authentication → Sign-in method → enable **Email/Password**.

Then Authentication → Users → Add user and create the admin email/password you want to use at:

- `https://riganrootsroutes.com/admin/`

Do not add a public admin sign-up page.

## 3. Authorize the website domains

Authentication → Settings → Authorized domains. Add the production domains you use, including:

- `riganrootsroutes.com`
- `www.riganrootsroutes.com` if the site uses it
- `riganroots.github.io` only if you want to test authentication on the GitHub Pages URL

## 4. Grant an account admin access

Copy the UID of the admin user from Firebase Authentication.

Firestore → Data → Start collection:

- Collection ID: `admins`
- Document ID: **the admin user's Firebase UID**

Create these fields exactly:

- `role` = `admin` (string)
- `name` = the team member's name (string)
- `active` = `true` (boolean)

The production security rules require both `role = admin` and `active = true`. Merely having a document in the `admins` collection is not enough.

To revoke an admin account without deleting the Firebase Authentication user, set that admin document's `active` field to `false`.

## 5. Test the customer booking flow

Open an experience detail page and use the booking/request-booking action, or open:

- `https://riganrootsroutes.com/booking/`

Submit a test request. A new document should appear under the Firestore `bookings` collection with a reference such as `RIG-20260917-ABC123` and status `New`.

The public form stores the request in Firestore and separately attempts to notify the team through the configured notification endpoint. No payment data is collected by the booking form.

## 6. Test the admin dashboard

Open:

- `https://riganrootsroutes.com/admin/`

Sign in using the Firebase Authentication admin account. Confirm that the test booking appears.

Current admin functions include:

- search and filter booking requests;
- booking status updates;
- WhatsApp and email follow-up drafts;
- internal notes;
- quoted amount and currency;
- CSV export;
- professional quotation creation;
- private customer quotation links;
- quote version history;
- customer quote acceptance.

The normal booking workflow is:

`New → Contacted → Quoted → Confirmed → Paid → Completed`

`Cancelled` can be used when a request does not proceed.

## 7. Test a quotation

From the admin dashboard:

1. Open the test booking.
2. Enter a quoted amount and currency.
3. Review or load the package itinerary.
4. Add inclusions, exclusions, payment terms and cancellation notes.
5. Choose a quote-valid-until date.
6. Publish the quotation.
7. Open the generated customer link in a private/incognito browser window.
8. Confirm that the quotation can be viewed without admin access and that no private admin notes are exposed.

## Security notes

The Firebase web `apiKey`, `projectId`, and app configuration in `firebase-config.js` are browser-side Firebase configuration and are expected to be present in frontend code. They do **not** grant admin access and do not replace Firestore Security Rules.

Never put a Firebase service-account private key, Google Cloud private key, admin password, payment secret, webhook secret or other server credential in this public repository.

The customer booking page currently collects contact and trip-planning details only. It does not collect card/payment credentials. If online payments are added later, use a proper payment provider with server-side verification rather than storing payment credentials in Firestore.

## Recommended production follow-up

After the first end-to-end test succeeds, the next hardening step should be Firebase App Check / bot protection for the public booking form and a server-backed notification/payment workflow if booking volume grows.

## Create new packages and destinations

In **Website content and photo editor**, enter a new package name and select a category (including Signature, Trekking, Festival, Culture and Adventure), then click **Add new package**. Fill the photo, summary, overview, duration, location and optional lists/itinerary. New products remain quotation-based. For a destination, enter a name and region category, add it, and complete its description, duration, season, best-for and photo. The editor assigns stable URLs automatically; renaming does not change the URL. Use the dropdowns to edit saved additions. Save draft to keep the content private, publish to make complete, visible items appear in the existing catalog, destination list and Plan My Trip choices. Check **Keep unpublished / remove from public website** and publish to hide an addition; the draft retains it for reuse. Uploaded photo files remain public. The homepage's curated cards and existing translations are not automatically altered.

The existing Firestore rules and revision-controlled draft/publish documents are reused. A 200 KB content limit applies across all draft entries, including hidden items. The editor displays saved content size; for a substantially larger catalog, migrate to per-entry documents rather than enlarging the payload indefinitely. Test an unpublished addition and a published addition, including its public detail URL, booking form, destination search and planning options, from an authenticated admin account and a private browser window before production use. Storage setup is unchanged.

## Manage the homepage

In **Website content and photo editor**, expand **Manage homepage sections and featured experiences**. Choose up to three experiences in order (one unique experience per position), show/hide existing homepage sections, and edit a section or tile heading, description and photo where available. Blank fields retain the original. New featured products must be complete and visible when publishing; drafts and hidden packages never appear. Category/region tile links, layout, navigation and footer are unchanged. The existing hero controls remain above the homepage manager. Save draft first; publishing applies the homepage and any other pending website edits together. Public images uploaded to Storage are public immediately. The existing Firestore draft/publish documents and rules are reused.

### Manual payment reconciliation (admin)
Open a booking, save a positive quoted amount and currency, then use **Payments received** to record each real-world receipt or refund. A payment reference, date and method are required. The dashboard calculates net received, outstanding balance, and overpayment in that booking's currency; the payment filter and exported CSV use the recorded ledger rather than the manually assigned booking status. Existing booking statuses are not proof of receipt. No payment provider is connected, and the ledger is only visible to authorized admins. The existing booking document admin permissions cover this field; no new Firestore rules are needed.
Entries are append-only in the dashboard (up to 100); a refund cannot exceed net received. Booking status is updated separately. The first entry locks the quote amount and currency, and the quote cannot be republished while a ledger exists. Correct actual refunds via refund entries; do not enter fictional transactions. Use an external accounting system for formal accounts and reconciliation.

### Trip operations (admin)
Open an individual booking and expand **Trip operations**. Set departure/end date, assignment names, accommodation and private notes, and use the preparation checklist. The traveller count is the count already saved on that booking. Add up to 50 supplier expenses, choosing the original currency and optionally entering planned and/or actual amounts. Costs are grouped by currency. Estimated margin is calculated only when all expense lines are in the quote currency and have planned amounts; the quote less actual costs appears only when all recorded lines have actual amounts. These are operational estimates, not formal accounting, cash flow, or verified profit. No automatic FX conversion, resource scheduling, supplier payments, or guide notifications are included. Saved plans are private booking fields under current admin rules. A revision check rejects overlapping edits from another session; reload the saved plan to resolve a conflict. The operations filter and CSV export use the saved plan and per-currency totals.

### Business analytics (admin)
Expand **Business analytics** above booking filters. It uses the currently loaded, authenticated booking records independently of search/status filters. Load more history to fetch up to five additional 100-record pages per click; coverage is labelled partial until no older records remain in the query. Refresh returns to the newest page. The date selectors filter booking cohorts by enquiry creation month (Asia/Kathmandu); the separate cash report filters actual recorded receipt/refund dates among all loaded bookings. Records without creation dates cannot appear in month trends. The current confirmed share uses current Confirmed, Paid and Completed statuses, not historical conversion. The financial report separates saved quotations, confirmed quote amounts, receipts, refunds, tracked outstanding balances, costs and comparable margins by currency. Bookings without reliable payment records are counted separately rather than assumed paid or outstanding. Cancelled bookings' recorded receipts/refunds and supplier costs remain included (cancelled quotes are excluded). Costs do not have transaction dates and are grouped by booking cohort; margins are operational estimates, not accounting profit. CSV export is aggregate only, includes scope and date range, and protects against spreadsheet formula strings. No public changes or new Firestore rules.

### Customer trip portal (requires Firestore rules deployment)
After merging, publish the added `nullablePortalAmount`, `validTripPortal`, and `match /tripPortals/{token}` rules from `firestore.rules` into the existing Firebase project's rules (retain any production-specific rules; do not replace unrelated protections). Test admin publishing, unauthenticated exact-token get, denied unauthenticated list/write, expiration, and revocation before distributing real customer links. The non-admin read is an unlisted bearer link, not account authentication. The URL token is generated from 32 cryptographically random bytes and held in the URL fragment. Public reads must be server-based; expiry is enforced by Firestore request time.
Open a quoted or confirmed booking and expand **Customer trip portal**. Review the exact customer snapshot, set the expiry date (Nepal time), enter customer-facing instructions, and publish. Only the allowlisted trip fields, already published quote details, and consistent recorded payment reconciliation are included; no contact information, internal notes, expense records, or transaction references are copied. Instructions are public to the link holder, so avoid sensitive personal data. Copy and share the link directly. Republishing updates the existing link; revoking deletes the separate snapshot and publishing again generates a new random link. Existing quotes remain separate, and portal revocation does not revoke those quote links or previously viewed/copied records. The portal is a manual snapshot, not a live booking feed: republish after changes to date, status, quotation or receipts. No payments or quote acceptances occur in the portal itself.

### Staff and supplier directory (requires Firestore rules deployment)
After merging, append the scoped `match /adminSettings/resources` rule into the live project's existing Firestore rules, without replacing other production-specific rules. Verify authorized admin reads/writes and denial to non-admin users before entering real supplier contacts. Use **Staff and supplier directory** to add and edit guide/host, driver/transport, hotel/accommodation, activity providers and other business contacts. Archive inactive resources rather than deleting them; category is immutable once saved. The directory is a bounded private document (200 records, 200,000-character payload). Concurrent edits reject stale revisions; reload before retrying. Business contacts are visible only to existing active admins, and no staff user accounts or role permissions are created. In **Trip operations**, select a primary guide, driver or hotel from the directory or continue to use manual names. Linked assignments store resource IDs and a name snapshot; editing the free-text name clears the link. Archived linked resources remain visible. Guide/driver overlap warnings use only loaded bookings and inclusive planned dates (departure day if end date omitted); they do not prevent saving or check outside schedules, hotel capacity, or bookings not loaded. Availability is manual, not a reservation system. No supplier contact is included in the customer portal.

### Role-scoped staff workspaces (requires Firestore rules deployment)
Deploy only the new staff functions and `match /staffProfiles/{uid}` in the live project, retaining production-specific booking, quote, content and admin rules. The repository also corrects malformed trip-portal regex lines; do not overwrite the existing live rules wholesale. Check the live administrator document has role `admin` and active `true`. Never place staff UIDs in the legacy `admins` collection.
Create each staff member's own email/password account in Firebase Authentication, using a secure credential handoff (do not share passwords in chat). Copy the UID and register it in the admin dashboard's Staff access panel with sales, operations or guide role. Review before activating. Use the booking-level Assign staff task panel to share a limited task snapshot and explicitly entered instructions. Do not enter personal contact details, passports, payment or other unnecessary confidential information in instructions or notes.
Staff sign in at /staff/ and can read only their own profile and role-matching assigned tasks, and update task status and notes. Admins can review and withdraw tasks or deactivate access. Task snapshots do not automatically sync to booking changes; withdraw stale tasks and assign corrected ones. Previously viewed information cannot be retracted. Changing role hides tasks for the old role; switching back can make them visible again, so withdraw obsolete tasks before switching roles. Admin lists show up to 100 profiles and 100 tasks per person; staff can page in sets of 50.
Before real use, test with disposable accounts for each role and a synthetic booking: cross-account reads, unauthorized booking/financial/content reads and writes, invalid status transitions, withdrawal, role changes and deactivation must be denied where appropriate. Verify existing admin and public booking flows still work. No staff account is created automatically by the site.
