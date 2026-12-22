# Petal & Bloom

A responsive floral shop built with Next.js, TypeScript, SQLite and Prisma. The storefront, shopping bag, WhatsApp inquiry flow, product and collection management, secure studio login and settings pages are connected to the same database.

## Requirements

- Node.js 22 LTS (Node 20.9 or later is supported by Next.js 16)
- SQLite is used by default for local development
- A Cloudinary account to enable studio image uploads

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. Use an admin password with at least 12 characters. Generate a session secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. Install packages and prepare the database:

   ```sh
   npm install
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

4. Open `http://localhost:3000`. Sign in to the studio at `/admin/login` with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

The seed command creates the initial admin account, five collections, ten clearly labeled demo products with sample PKR prices, a crocheted black rose listed at PKR 1,500 (discounted to PKR 1,200) with a four-photo gallery, and the store settings. Running the seed again updates the admin password and leaves existing products intact. Never expose the seed command or admin credentials as a public endpoint.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma |
| `SESSION_SECRET` | Yes | At least 32 characters; signs the HTTP-only admin session cookie |
| `ADMIN_EMAIL` | For initial seed | Private administrator email |
| `ADMIN_PASSWORD` | For initial seed | Private administrator password; at least 12 characters |
| `WHATSAPP_NUMBER` | Recommended | Business phone number in international digits, without `+` or spaces; copied into initial store settings |
| `CONTACT_EMAIL` | Optional | Public-facing store contact; never copied from the private admin login email |
| `CLOUDINARY_CLOUD_NAME` | For image uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For image uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For image uploads | Cloudinary API secret; kept on the server |
| `NEXT_PUBLIC_SITE_URL` | Recommended in production | Canonical site origin used for metadata |

Image files are size- and format-checked on the server and uploaded to Cloudinary without exposing the API secret to the browser. WhatsApp inquiries are saved as unconfirmed inquiries before opening the business chat; the shop must still confirm availability and delivery.
Product and collection photos can use Unsplash URLs or images uploaded to the configured Cloudinary account.

The studio dashboard can manage products, product visibility and inventory, collections, inquiry statuses, store contact and social links, logo, and the WhatsApp number. Database-backed rate limits protect sign-in, public inquiries and image uploads.

Before launch, replace the editorial sample testimonials on the home page with customer reviews published with permission. Ten seeded products and their descriptions are explicitly marked as demo content; the crocheted black rose uses the supplied product details.

## Validation

```sh
npm run typecheck
npm run lint
npm run build
```

The production build and database-backed flows require the environment variables and a reachable PostgreSQL database. Cloudinary uploads additionally require valid Cloudinary credentials.
