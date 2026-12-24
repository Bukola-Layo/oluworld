# Oluworld Photography

Website for Oluworld Photography, built with Next.js and Sanity. The site presents portfolio work, services and packages, and lets visitors send enquiries or book a session. All site copy and media are managed in Sanity Studio, embedded at `/studio`.

- Repository: https://github.com/Bukola-Layo/oluworld

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19 and TypeScript
- Tailwind CSS v4
- Sanity Studio v6 with `next-sanity`
- Motion and GSAP for animation
- FormSubmit for enquiry email delivery
- Cloudflare Turnstile for optional bot protection

## Features

- Portfolio browsing by category, with project detail pages and image/video galleries
- Private client galleries protected by unique access codes, signed sessions, and optional download controls
- Lightbox for gallery media with keyboard and screen-reader support
- Service pages with packages, calls to action, and project-gallery fallback
- About, contact, testimonials, and FAQ sections
- Enquiry form with validation, origin checks, rate limiting, optional Turnstile, and FormSubmit delivery
- Session booking through a Google Calendar Appointment Schedule
- Floating WhatsApp contact button
- Light and dark theme
- SEO metadata, sitemap, robots, and JSON-LD structured data
- Hourly incremental static regeneration plus signed, tag-based on-demand revalidation
- Content Security Policy and hardened security headers
- Sanity-powered content for pages, projects, services, categories, testimonials, clients, and journal entries

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- A Sanity project and dataset

### Installation

```bash
npm install
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Fill in `.env.local` before starting the app.

### Environment Variables

See `.env.example` for the full template.

| Variable                                  | Required | Purpose                                                              |
| ----------------------------------------- | -------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`           | Yes      | Sanity project ID                                                    |
| `NEXT_PUBLIC_SANITY_DATASET`              | Yes      | Sanity dataset, usually `production`                                 |
| `NEXT_PUBLIC_SITE_URL`                    | Yes      | Canonical site URL used for metadata and origin checks               |
| `NEXT_PUBLIC_GOOGLE_CALENDAR_BOOKING_URL` | No       | Fallback booking URL when none is set in Sanity                      |
| `NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER`       | No       | WhatsApp number in international format without `+` or a leading `0` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`          | No       | Cloudflare Turnstile site key                                        |
| `BOT_CHALLENGE_SECRET`                    | No       | Cloudflare Turnstile secret key                                      |
| `ENQUIRY_TO_EMAIL`                        | No       | Optional recipient override; defaults to `contactEmail` in Sanity    |
| `SANITY_API_READ_TOKEN`                   | Yes      | Server-side Sanity read token for private client gallery queries     |
| `SANITY_REVALIDATE_SECRET`                | Webhook  | Shared secret used to verify Sanity revalidation webhook signatures  |
| `CLIENT_GALLERY_SECRET`                   | Yes      | Long random secret used to sign client gallery sessions              |
| `SANITY_API_TOKEN`                        | Yes      | Server-side Sanity editor token for content scripts and saving client favourites |

Enquiries are delivered via FormSubmit to `contactEmail` in Sanity (or `ENQUIRY_TO_EMAIL` if set). Activate the address once on formsubmit.co on the first submission.

`SANITY_API_TOKEN` must be set so client favourite selections can be saved to Sanity Studio. Keep it server-side; never expose it with a `NEXT_PUBLIC_` prefix.

Generate `CLIENT_GALLERY_SECRET` and `SANITY_REVALIDATE_SECRET` with cryptographically random values, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Never commit `.env.local` or paste tokens into client-side code. Only variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

### On-Demand Revalidation

Pages revalidate hourly by default. To publish Sanity changes immediately, create a Sanity webhook and point it at the site:

- **URL:** `https://your-domain.com/api/revalidate`
- **Method:** `POST`
- **Secret:** set the same value as `SANITY_REVALIDATE_SECRET`
- **Trigger:** create, update, and delete

The endpoint verifies Sanity's `sanity-webhook-signature` header and rejects requests when the secret is missing or the signature is invalid or older than five minutes. It revalidates the affected Sanity tags (plus the shared `sanity` tag) and is safe to call repeatedly.

### Run Locally

```bash
npm run dev
```

- Website: http://localhost:3000
- Sanity Studio: http://localhost:3000/studio

## Available Scripts

| Command             | Description                           |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Start the Next.js development server  |
| `npm run build`     | Create a production build             |
| `npm run start`     | Start the production server           |
| `npm run lint`      | Run ESLint                            |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run format`    | Format the repository with Prettier   |

## Content Management

Content is managed in Sanity Studio at `/studio`.

- **Singletons:** Site Settings, Home Page, About Page.
- **Documents:** Projects, Portfolio Categories, Services, Client Galleries, Testimonials, Clients, Journal.
- **Client galleries:**
  - Each gallery has a unique access code generated in Studio, a slug, cover image, and bulk-uploaded image grid.
  - Set the gallery status to **Published** and share the access code with the client; the public access page is `/client-gallery`.
  - Image and ZIP downloads are opt-in per gallery. Expired galleries stop granting access automatically.
  - Gallery access codes are validated on the server and sessions use an HMAC-signed HttpOnly cookie.
  - Client favourite selections are saved to the gallery document in Sanity (as references to the original image assets) via a session-protected server endpoint. In Studio, open the standalone **Client Favourites** tab beside **Access & downloads** to view selections, copy filenames or serial IDs, and export CSV.
  - Sanity image assets remain publicly reachable URLs. Access-code gating protects the gallery pages and download routes, not direct CDN URLs; use a private media provider if strict asset privacy is required.
- **Project and service galleries:**
  - Drop multiple images into **Gallery images** to upload in bulk.
  - Each image can have alt text and an optional caption. Mark an image as decorative when it adds no information.
  - Add videos under **Gallery videos** with a required poster image and optional caption.
  - Images display before videos. Service galleries fall back to the matching project gallery when empty.
- Images and videos are served from the Sanity CDN.

## Project Structure

```text
app/            Next.js routes, pages, and the enquiry API
components/     Layout, sections, gallery, booking, and form components
lib/            Sanity client, queries, types, validation, email, and utilities
sanity/         Sanity Studio configuration and schemas
scripts/        Content seeding and migration scripts
public/         Static assets
styles/         Global styles and Tailwind entry point
```

## Content Scripts

The scripts in `scripts/` use `SANITY_API_TOKEN` from `.env.local` and write to the configured dataset. Review them before running.

```bash
node scripts/seed-sanity.mjs
node scripts/seed-about-page.mjs
node scripts/migrate-gallery-bulk.mjs
```

`migrate-gallery-bulk.mjs` converts legacy gallery items into the current image and video gallery structure. It is safe to re-run.

## Deployment

The project is designed for Vercel but can run on any platform that supports Next.js.

1. Import the repository and set the environment variables in the hosting provider.
2. Add the production domain to the allowed CORS origins in the Sanity project settings.
3. Add the signed Sanity webhook described in [On-Demand Revalidation](#on-demand-revalidation).
4. Build with `npm run build` and start with `npm run start`.
5. Confirm the enquiry API uses the Node.js runtime and can reach `formsubmit.co`, and activate the recipient email on formsubmit.co after the first test submission.

Pages revalidate hourly by default, and the webhook makes published Sanity changes appear without a redeploy. Security headers, including a Content Security Policy that allows the Google Calendar booking frame and Sanity Studio, are applied to every route by `next.config.ts`.

### Security Notes

- CSP allows `'unsafe-inline'` scripts for the theme bootstrap and Next.js inline scripts. Tighten it with nonces if the inline theme script is moved into a bundler-managed component.
- `frame-ancestors 'none'` and `X-Frame-Options: DENY` block embedding the site.
- Client gallery CDN asset URLs remain public; the access code protects pages and download routes only.

## Repository Notes

Large local-only files are intentionally excluded from Git:

- `seed-assets/`
- `docs/`
- `prd`
- Video files such as `*.mp4` and `*.mov`

Media for the live site is stored in Sanity.

## License

This repository is proprietary to Oluworld Photography. All rights reserved.
