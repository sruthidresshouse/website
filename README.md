# Sruthi Dress House

Landing page with a password-protected product manager at `/admin`. Built with Next.js and Postgres.

## Put it on Vercel

1. Create a private GitHub repository and upload everything in this folder.
2. In Vercel, choose Add New > Project and import the repository.
3. Add an environment variable `ADMIN_PASSWORD` with at least 12 characters, then deploy.
4. In the project's Storage tab, create a Neon Postgres database and connect it to the project. This adds `DATABASE_URL`.
5. Redeploy the project. The tables are created automatically.
6. Open `/admin` on the site's address and sign in.

## Good to know

- Products and their photos are stored in the database. Photos are shrunk on the phone before upload.
- Changing `ADMIN_PASSWORD` and redeploying signs out every device.
- After 8 wrong passwords, that connection is locked out for 15 minutes.
- "New arrivals" stays hidden until there is a product to show.
- The phone number, Instagram name, categories and sizes are in `lib/shop.js`. The other text is in `app/page.jsx`.

## Storage alerts

The site checks its storage once a day and emails a warning at 80% and 95% full, then weekly. Set `SMTP_USER` (a Gmail address), `SMTP_PASS` (a Google app password) and `CRON_SECRET` (long random text) in Vercel, and optionally `ALERT_EMAIL`, then redeploy.

## Run it on a computer

Copy `.env.example` to `.env.local`, fill in both values, then run `npm install` and `npm run dev`.
