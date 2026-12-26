# Yesh Events Gold Edition
Node 22.13+ required. In Windows CMD run npm install, set "ADMIN_PASSWORD=YOUR_OWN_PRIVATE_PASSWORD" (12+ characters), then npm run dev. Open the URL printed by Vite. Double-click or double-tap logo to sign in. First run creates the password hash; existing data/events.sqlite retains its original password. Copy existing data folder only if you want to retain records. Backend uses 5174. Build with npm run build; start with npm start.

Sample wedding photographs are remote Wikimedia Commons CC BY-SA 4.0 references, credited on screen. They are not Yesh Events portfolio images. Other categories need actual photos uploaded by admin. Remote availability is not guaranteed. Email OTP is not implemented. Before public deployment configure HTTPS, secure cookies, backups, rate limiting for public enquiries and a security review.

## Origin fix and SVG edition
Use the exact frontend URL printed by Vite (127.0.0.1). The launcher passes that origin to the backend, including any fallback port. The proxy preserves the browser host and forwards relative /api and /media paths. Backend health: http://127.0.0.1:5174/api/health. The backend root is not a website during development. Do not expose DEV_ORIGIN in production. The traced logo is a transparent SVG with vector paths.
Backend smoke tests passed for login, rejecting foreign origins, enquiry creation and protected retrieval. Frontend build could not be run in the offline generation environment. No test database or password is bundled.
