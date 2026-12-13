# Bourehla Aesthetics & Cosmetics

A responsive React + TypeScript website and Express + MongoDB appointment-request system for one beauty business. There are no checkout or payment flows. Appointment requests start as `PENDING` and require manual confirmation by the business.

The workspace has no supplied studio photos, service menu, prices, address, phone number, or hours. The site intentionally avoids invented business facts and unrelated stock photography. It presents editable default copy, empty service/package/gallery states, and a private owner dashboard for publishing verified business content.

## Requirements

- Node.js 20+
- MongoDB connection string (Atlas or another MongoDB deployment)
- Optional Cloudinary account for image uploads

## Local development

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) for the first owner account.
3. Install and start the workspace:

   ```sh
   npm install
   npm run admin:create
   npm run dev
   ```

   The Vite website is at `http://localhost:5173`; the API is at `http://localhost:4000`.
4. Open `/admin/login`, sign in, and add verified services before accepting appointment requests. Add approved photos and packages as available. Configure contact information and working hours in **Website details**.

`npm run admin:create` creates an account once; it refuses to overwrite an existing account. Do not commit environment files or share deployment secrets.

## Production setup

The deployment uses a same-origin API proxy so the HTTP-only admin session cookie works without storing a JWT in browser storage:

1. Push this repository to GitHub.
2. Create a Cloudflare Pages project from the repository. Set the project root to `/`, the build command to `npm ci && npm run build -w client`, and the output directory to `client/dist`. Set the Pages environment variable `API_ORIGIN` to the deployed API base URL, with no trailing `/api` (for example `https://your-api.example`). The Pages Function in `functions/api/` forwards `/api/*` requests.
3. Deploy the API as a Node web service on Render from the repository root. The included `render.yaml` has its build, start, health-check, and environment-variable settings. Add the actual Pages site origin to `CLIENT_ORIGIN`. Use the Render URL as the Pages `API_ORIGIN`.
4. Create a MongoDB Atlas M0 cluster and set `MONGODB_URI` on the API. Configure Atlas network access for the API host; avoid opening database access broadly if your hosting setup supports a stable outbound IP. Run `npm run admin:create` with the production database and owner credentials from a trusted local environment.
5. To enable gallery uploads, create a Cloudinary account and set its cloud name, API key and API secret on the API service. If these are omitted, gallery image upload returns an explicit configuration error; other site features continue working.
6. On the first owner login, populate the service catalogue and only publish accurate, approved content. The website can accept service-based appointment requests after at least one active service exists.

Keep the frontend and API on the same origin through the included Pages Function. This avoids dependence on cross-site third-party cookies. If you change the API routing, ensure browser credentials, CORS, and secure cookie settings are updated together.

## Free-tier notes

Free plans and quotas change. Verify current limits, retention rules, and acceptable-use terms with each provider before launch:

- **Cloudflare Pages:** static hosting and Pages Functions have plan-specific request, CPU, build and bandwidth limits. The function forwards API requests; it does not replace the separately hosted API.
- **Render:** free web instances may sleep when idle, which can cause a cold start and delayed first response. Free instances are not an uptime guarantee and should not be treated as a production SLA.
- **MongoDB Atlas M0:** shared, limited storage/compute and connection capacity; no production-grade high availability or backup guarantees. Watch storage limits and configure database access carefully.
- **Cloudinary:** free account has usage quotas for storage, transformations and delivery. Keep image sizes optimized and monitor usage.
- A custom domain, if desired, may have a separate registration cost. The application does not require one to run.

No paid provider integration, payment collection, deposit, or payment gateway is included.

## Main API routes

- Public content: `GET /api/content/{settings,services,packages,gallery,testimonials}`
- Customer requests: `POST /api/public/appointments`, `POST /api/public/contact`
- Admin session: `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`
- Protected owner resources: `/api/admin/appointments`, `/api/admin/services`, `/api/admin/categories`, `/api/admin/packages`, `/api/admin/gallery`, `/api/admin/testimonials`, `/api/admin/settings`, `/api/admin/messages`, `/api/admin/media`

The dashboard supports appointment status changes, rescheduling, internal notes, services, packages, gallery images, business information and image uploads. Contact-form messages are stored for the owner and are not emailed; review them using the protected messages endpoint or add a configured notification provider before launch.
