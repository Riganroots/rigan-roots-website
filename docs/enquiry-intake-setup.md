# Phase 16A — private website enquiry receiver

This is a staged backend. The public Plan and Contact forms still use Formspree. Do not switch the forms until the receiver is deployed, permissions are verified and a test enquiry is successfully saved.

## Setup (one dedicated account, never an admin account)

1. In Firebase Authentication, create a dedicated Email/Password user for the enquiry receiver. Use a unique strong generated password, not an owner's password. Copy its UID. Do not add this UID to admins or staffProfiles.
2. In Firestore Console, create collection `enquiryWriters`, document ID equal to that UID, with a boolean field `active: true`. Only console operators can write this collection under the default deny rule. To revoke access, set active to false or disable the dedicated Auth user.
3. Review differences between live Firestore rules and the repository's `firestore.rules`, then publish the merged rules. Do not overwrite unrelated live rules. Existing public booking creation remains unchanged; the writer only receives the additional right to create validated website enquiry records.
4. In Cloudflare, create a Turnstile widget for riganrootsroutes.com and www.riganrootsroutes.com. Keep the secret private; the site key is public.
5. Create a separate Worker using `workers/enquiry-intake.js` as the module entrypoint. Set the following dashboard bindings:
   - TURNSTILE_SECRET (Secret)
   - FIREBASE_WRITER_PASSWORD (Secret)
   - FIREBASE_WRITER_EMAIL (Secret)
   - FIREBASE_WRITER_UID (variable)
   - FIREBASE_PROJECT_ID (variable)
   - FIREBASE_API_KEY (variable; Firebase web API key, not an admin or service-account key)
6. Save/deploy the Worker, and note its HTTPS URL ending in /enquiry. Do not place any secret into a public JS file, GitHub, or chat.
7. Next phase: add a feature-flagged web form adapter with the public Turnstile site key and Worker URL. Render Turnstile with action rigan-enquiry, validate the form, collect guest consent as explained by the form, and construct a JSON payload according to buildRecord. Keep Formspree active until end-to-end delivery tests pass. Acknowledge submission only after durable Firestore success; do not send automated emails until the sender configuration is verified.

## Endpoint contract

POST /enquiry, JSON, approved production origins only. The frontend must supply a stable UUID v4 requestId generated via crypto.randomUUID(), kind (contact or plan), consent true after the guest submits the disclosed form, fullName, email or phone, preferredContact (Email or WhatsApp), experienceName, travelDate (exact YYYY-MM-DD or empty), travellers (integer 0 for unknown, otherwise 1–100), nationality (country of residence as supplied), specialRequests (including planning month and preferences if supplied, max 3000 chars), language (en/ja/de/hi/es), turnstileToken. Contact requires email and message. Never send passport, payment or sensitive medical data. Do not convert a requested month to an invented exact date. A duplicate request cannot replace a booking; in an ambiguous network failure, ask the team to check the reference/request before retrying outside the CRM. This version does not send customer or team email.

## Checks before activation

- Confirm the dedicated writer cannot read, update, delete bookings or access admin data.
- Confirm normal public booking submissions still work.
- Try valid contact and planner submissions with a real Turnstile widget; verify the private booking dashboard source and follow-up workflow.
- Try invalid/expired challenge, unwanted origin, malformed input and duplicate request ID.
- Verify the privacy notice describes the configured services, test mobile and international languages, then activate the frontend. Local mock tests are not proof of deployed rules or actual Turnstile behavior.
