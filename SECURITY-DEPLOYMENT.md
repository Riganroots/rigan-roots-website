# Rigan website privacy and security deployment checklist

The website is hosted on GitHub Pages and uses Firebase Authentication and Firestore. Repository changes do not automatically deploy Firestore security rules.

## Before going live

- Review the privacy notice with the business owner. Confirm provider list, actual retention/deletion practices, international processing and local legal requirements. It is a descriptive notice, not a compliance certification.
- Review the new Firestore rules in the Firebase Emulator Suite or a staging project with fabricated records. Keep the production rules backup. The included Node tests check client-side behavior and rule structure, not Firestore authorization semantics.
- Verify these scenarios in staging: anonymous visitor cannot list or read bookings, drafts, staff directories or payment settings; active staff can read only their own allowed assignments; valid public quote can be viewed and accepted through the existing batch; expired/superseded/cancelled quote cannot be read or accepted; accepting either half of the batch alone fails; admin can still read and edit existing bookings and quotes; expired trip portal is denied.
- Publish the reviewed rules in the correct Firebase project only after these tests. Do not loosen rules to troubleshoot an individual access error.
- Merge the web change and test the privacy preferences, contact forms, booking form and quotation flow on desktop and mobile. Confirm no analytics requests before consent and after rejection. Check GA enhanced measurement and disable any URL/form tracking that collects personal data.
- Review the authorized domains in Firebase Auth; remove unused domains. Enable MFA for business account logins where available, use individual admin accounts and review active roles periodically.
- Configure Firebase App Check with an appropriate web provider. First observe request metrics, then stage enforcement, including ordinary public booking and quotation workflows. Public form spam and abuse are not prevented by authentication rules alone.
- Confirm GitHub Pages Enforce HTTPS in repository settings. The live homepage returned HTTPS but did not expose strict transport, frame denial or content security headers in the inspection. Add and test suitable HTTP response headers at a configurable hosting or reverse-proxy layer: HSTS, CSP including frame-ancestors, X-Content-Type-Options, Referrer-Policy and Permissions-Policy. Use a report-only CSP rollout and explicit provider allowlists; a meta element is not a substitute for response header directives.
- Keep customer links confidential; they remain bearer links, not identity-verified customer logins. Retire or revoke old links as appropriate. Stale or expired quotes may now require a new quote.
- Keep user data out of public repository files, analytics, screenshots and support logs. Review former exports and expired records according to the owner's approved retention schedule.
