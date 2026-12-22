# Rigan ImageKit upload gateway

The website stays on GitHub Pages and Firebase Auth/Firestore remains unchanged, including the Spark plan. The Worker is a separate HTTPS upload service; never migrate the domain or change DNS for this setup.

## Deploy
1. Sign in to Cloudflare, choose Workers & Pages, create a Worker named **rigan-image-upload** on the free Workers plan.
2. Replace the Worker module with the complete source of `backend/imagekit-worker.mjs` in this repository. Deploy.
3. In ImageKit Developer Options → API Keys, create a restricted key with media management read/write access only (no account management access). Keep the private key confidential; do not paste it in GitHub, chat, or the admin website.
4. In Cloudflare Worker Settings → Variables and Secrets add a **Secret** named `IMAGEKIT_PRIVATE_KEY`, paste the private key there, then deploy. Never use a plain text variable for the key.
5. Confirm the Worker is in the user's own Cloudflare account. Its URL should be `https://rigan-image-upload.<your-subdomain>.workers.dev/upload`. Set the exact URL in `imagekit-upload-config.js`, via a reviewed PR; this public URL is not a secret. Do not point the website to a third-party Worker.
6. Verify that a POST without a Firebase bearer token returns 401 for an allowed origin, then sign in to Rigan admin and upload a non-private travel photo. Confirm it is in the ImageKit folder /rigan/website-media; only save draft or publish after previewing. Check the public site on desktop and mobile.
7. If needed, verify the project's existing Firestore rule permits users to read their own /admins/{uid} document, and the admin document has role=admin, active=true. Do not relax the security rules.

## Security
The service sends Firebase ID tokens only to Google's APIs to validate identity, revocation and the admin record. It does not send them to ImageKit. The ImageKit key is server-side only, and uploads are independent of Firebase Storage. The endpoint accepts only Rigan site origins in browsers, POST with a validated active admin, JPEG/PNG/WebP bytes with size limits, and a fixed upload folder. File names are unique and overwriting is off. The client optimizes and re-encodes before upload.
Uploads are public immediately; site selection goes live only upon Publish. Do not upload passports, private customer documents, or confidential information. Review ImageKit and Cloudflare free-plan quotas; no billing change is needed for setup within free-plan limits.
