# Private website enquiry receiver — staged direct delivery

The public Plan, Contact and English/Japanese/German partner forms still use Formspree by default. The opt-in adapter is installed but disabled. Do not switch the forms until the receiver is deployed, permissions are verified and a test enquiry is successfully saved.

## Setup (one dedicated account, never an admin account)

1. In Firebase Authentication, create a dedicated Email/Password user for the enquiry receiver. Use a unique strong generated password, not an owner's password. Copy its UID. Do not add this UID to admins or staffProfiles.
2. In Firestore Console, create collection `enquiryWriters`, document ID equal to that UID, with a boolean field `active: true`. Only console operators can write this collection under the default deny rule. To revoke access, set active to false or disable the dedicated Auth user.
3. Review differences between live Firestore rules and the repository's `firestore.rules`, then publish the merged rules. Do not overwrite unrelated live rules. Existing public booking creation remains unchanged; the writer only receives the additional right to create validated website enquiry records.
4. In Cloudflare, create a Turnstile widget for riganrootsroutes.com and www.riganrootsroutes.com. Keep the secret private; the site key is public.
5. Create a separate Worker named `rigan-enquiry-intake` using `workers/enquiry-intake.js` as the module entrypoint. Set the following dashboard bindings:
   - TURNSTILE_SECRET (Secret)
   - FIREBASE_WRITER_PASSWORD (Secret)
   - FIREBASE_WRITER_EMAIL (Secret)
   - FIREBASE_WRITER_UID (variable)
   - FIREBASE_PROJECT_ID (variable)
   - FIREBASE_API_KEY (variable; Firebase web API key, not an admin or service-account key)
6. Save/deploy the Worker, and note its HTTPS URL ending in /enquiry. Do not place any secret into a public JS file, GitHub, or chat.
7. Keep the feature flag in `enquiry-web-config.js` false until the backend is verified. After the Worker and updated Rules are deployed, configure its exact HTTPS Worker URL and public Turnstile site key in a reviewed PR. Enable direct delivery only after a controlled end-to-end test. Never put secrets in GitHub. When enabled, the forms use Turnstile with action `rigan-enquiry`, then acknowledge submission only after successful Firestore storage. They do not automatically fall back to Formspree after a failed direct request, because the first attempt may have succeeded. No automated emails are sent.

## Endpoint contract

POST /enquiry, JSON, approved production origins only. The frontend must supply a stable UUID v4 requestId generated via crypto.randomUUID(), kind (contact or plan), consent true after the guest submits the disclosed form, fullName, email or phone, preferredContact (Email or WhatsApp), experienceName, travelDate (exact YYYY-MM-DD or empty), travellers (integer 0 for unknown, otherwise 1–100), nationality (country of residence as supplied), specialRequests (including planning month and preferences if supplied, max 3000 chars), language (en/ja/de/hi/es), turnstileToken. Contact requires email and message. Never send passport, payment or sensitive medical data. Do not convert a requested month to an invented exact date. A duplicate request cannot replace a booking; in an ambiguous network failure, ask the team to check the reference/request before retrying outside the CRM. This version does not send customer or team email.

## Checks before activation

- Confirm the dedicated writer cannot read, update, delete bookings or access admin data.
- Confirm normal public booking submissions still work.
- Try valid contact and planner submissions with a real Turnstile widget; verify the private booking dashboard source and follow-up workflow.
- Try invalid/expired challenge, unwanted origin, malformed input and duplicate request ID.
- Verify the privacy notice describes the configured services, test mobile and international languages, then activate the frontend. Local mock tests are not proof of deployed rules or actual Turnstile behavior.

## Partner enquiries and follow-ups

A `kind: partner` payload carries company, market, contactName, email, optional HTTPS website, interest (one of the five public form choices), message, consent true, and the same UUID and Turnstile token. It creates a new private `tradePartners/web-<UUID>` record as Prospect, with a Nepal-date follow-up due on the intake date. It cannot update existing partners, set rates, or read private records. Confirm the dedicated writer cannot read/list/update/delete `tradePartners`; public visitors and ordinary staff must also be denied. Confirm the new record appears under Travel partners → Follow-up due. Existing partner entries are not changed or deduplicated automatically. Existing email intake remains in service while the flag is disabled.

Before activating, test contact, planner and all partner language forms with synthetic contacts. Confirm challenge rejection, durable success response, and ambiguous error behavior. Never enter real customer details during setup. Direct capture does not send notification emails; staff should check the booking and partner queues. If setup is not ready, leave the feature flag false.
