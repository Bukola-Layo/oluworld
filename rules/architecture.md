---
name: oluworld-architecture
description: System architecture, folder structure, data flow, and technical decisions for the Oluworld Photography website (Next.js + Sanity). Read before creating routes, schemas, integrations, or deployment config.
---

# Architecture — Oluworld Photography Website

Source of truth: *Oluworld Photography — Website Redesign PRD v1.0*.
If this file and the PRD conflict, the PRD wins; flag the conflict and update this file.

## 1. Principles

1. **CMS controls content, never layout.** Sanity stores text, media, ordering, and visibility. Layout, typography, spacing, grids, and responsive rules live in code only.
2. **Image-led and fast.** Every architectural choice protects image/video performance and Core Web Vitals.
3. **Start simple, add services only when justified.** Sanity-managed media first. Add Cloudinary only if transformations, bandwidth, or video needs prove Sanity insufficient. Never pay for duplicate storage.
4. **Client ownership.** Domain, hosting, Sanity project, email provider, and analytics accounts are created under the client; the developer is an invited collaborator.
5. **MVP first.** Build Phase 1 completely before Phase 2 features. Keep schemas ready for Phase 2 but do not build its UI early.

## 2. Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js (App Router, latest stable) | Server Components by default |
| Language | TypeScript (strict) | No `any` without a justified comment |
| Styling | Tailwind CSS | Design tokens only; see `design-styles.md` |
| CMS | Sanity Studio | Embedded at `/studio` or separate project (see §9) |
| Media | Sanity assets (default); Cloudinary optional | Decision pending (PRD §22) |
| Validation | Zod | Shared by form client and server endpoint |
| Email | Transactional provider (e.g. Resend) | Enquiry notifications |
| Analytics | Privacy-conscious provider (e.g. Plausible/GA4) | Events listed in §8 |
| Version control | GitHub | PR-based, protected `main` |
| Hosting | Vercel, or a Hostinger plan that supports Next.js | Decision pending; confirm limits before launch |
| Dev tooling | Antigravity (AI-assisted) | Follow all four rule files |

## 3. Routes (App Router)

```
/                          Home
/portfolio                 Portfolio index (all projects, category filter)
/portfolio/[category]      Category landing: wedding | engagement | fashion |
                           corporate-portraits | photoshoot-sessions
/portfolio/[category]/[slug]   Project detail
/about                     About
/services                  Services overview
/services/[slug]           Service detail
/journal                   Article index            (Phase 2)
/journal/[slug]            Article detail           (Phase 2)
/contact                   Contact / Book a Session
/clients                   Client showcase          (optional, Phase 2)
/studio                    Sanity Studio (if embedded)
/api/enquiry               POST: enquiry endpoint
/api/revalidate            POST: Sanity webhook → cache revalidation
/sitemap.xml, /robots.txt  Generated
```

Primary nav: **Home · Portfolio · About · Services · Journal · Contact**. Portfolio categories are reached via a dropdown or the Portfolio landing page, not as extra top-level items. Hide Journal from nav until it launches.

## 4. Folder structure

```
/
├─ app/
│  ├─ (site)/                  Public routes
│  │  ├─ layout.tsx            Header, footer, fonts, metadata defaults
│  │  ├─ page.tsx
│  │  ├─ portfolio/…
│  │  ├─ about/page.tsx
│  │  ├─ services/…
│  │  ├─ journal/…
│  │  └─ contact/page.tsx
│  ├─ studio/[[...tool]]/page.tsx
│  ├─ api/
│  │  ├─ enquiry/route.ts
│  │  └─ revalidate/route.ts
│  ├─ sitemap.ts
│  ├─ robots.ts
│  └─ not-found.tsx
├─ components/
│  ├─ ui/                      Primitives: Button, Input, Dialog, Link…
│  ├─ layout/                  Header, Footer, Nav, Container
│  ├─ media/                   SanityImage, HeroMedia, VideoPlayer
│  ├─ gallery/                 Gallery, Lightbox
│  ├─ sections/                Home and page sections
│  └─ forms/                   EnquiryForm
├─ lib/
│  ├─ sanity/                  client, queries (GROQ), image builder, types
│  ├─ email/                   send-enquiry.ts
│  ├─ validation/              zod schemas
│  ├─ seo/                     metadata helpers, JSON-LD
│  ├─ analytics/               track() wrapper
│  └─ utils/
├─ sanity/
│  ├─ schemaTypes/             documents/ objects/
│  ├─ structure.ts             Studio desk structure
│  └─ sanity.config.ts
├─ styles/                     globals.css, tokens
├─ public/
├─ docs/                       Editor guide, handover notes
└─ .env.example
```

Rules: route files stay thin (fetch → compose sections). Reusable UI goes in `components/`. All GROQ lives in `lib/sanity/queries`, never inline in components.

## 5. Content model (Sanity)

**Documents**

| Type | Key fields |
| --- | --- |
| `siteSettings` (singleton) | siteName, contactEmail, phone, whatsappNumber, social URLs, default SEO (title template, description, OG image) |
| `homePage` (singleton) | hero (see below), featuredProjects[ref], showcasedCategories[ref], aboutPreview, featuredTestimonials[ref], finalCta, section order/visibility (limited) |
| `category` | title, slug, description, cover, order |
| `project` | title, slug, category (ref), cover, description/story, gallery[], video (optional), date, location, relatedProjects[ref], featured, seo, status via draft/publish |
| `aboutPage` (singleton) | name, portrait, bio, story, philosophy, approach, highlights, clients, CTA |
| `service` | title, slug, description, cover, gallery/samples, CTA, packages[] (optional, hidden unless enabled), order |
| `testimonial` | clientName, quote, image (optional), category (ref), featured, order, visible |
| `client` | name, logo (optional), order, visible |
| `article` | title, slug, cover, summary, body (portable text), category, author, publishedAt, relatedProject (ref), seo |
| `enquiry` (optional) | Stored submission records for review (only if storage is chosen) |

**Hero object**: `mediaType` (image | video), desktop media, mobile media (optional), poster/fallback image (required for video), focal point (hotspot), headline, supportingText, ctaLabel, ctaHref, ctaVisible. Container, typography, and animation are **not** fields.

**Gallery item object**: image or video, alt (required for images), caption (optional), ordering by array position. Allow mixed aspect ratios; the frontend decides layout.

**Schema rules**
- Every document that renders publicly has a unique `slug` (validated), SEO fields (title, description, OG image) with sensible fallbacks.
- Mark required fields with `validation(Rule => Rule.required())` and add helper `description` text in plain language.
- Use singletons for `siteSettings`, `homePage`, `aboutPage` (no create/delete in desk structure).
- Prevent deleting assets still referenced by published content (rely on Sanity reference integrity; do not use weak references for media).
- Provide recommended image size/aspect-ratio guidance in field descriptions.
- Do **not** expose fields for fonts, colors, spacing, grids, or page structure.

## 6. Data fetching and caching

- Fetch in Server Components using the Sanity client with GROQ and typed results. Request only needed fields; project images with their dimensions and LQIP/blur data.
- Use Next.js cache tags per content type (e.g. `project`, `category`, `home`, `settings`).
- **Revalidation:** Sanity webhook → `/api/revalidate` (signature-verified, see `security.md`) → `revalidateTag`. Published or unpublished content must reach the site without a redeploy.
- Use `generateStaticParams` for project, category, service, and article routes. Unknown slugs return `notFound()`.
- Draft preview: use Sanity draft mode with a protected preview route; never expose drafts on public routes.

## 7. Media architecture

1. Render all Sanity images through one `SanityImage` component wrapping `next/image` (or Sanity's CDN loader) with:
   - responsive `sizes` per layout context,
   - explicit width/height from asset metadata (prevents layout shift),
   - blur placeholder where available,
   - `priority` only for the above-the-fold hero image.
2. Honour hotspot/crop from Sanity for focal-point positioning (`object-position`).
3. Art direction: if a mobile hero exists, render a `<picture>` or conditional source for it.
4. Video (`VideoPlayer`): poster always required; `muted playsInline` for autoplay; `preload="metadata"` (or `none` on mobile/data-saver); no forced audio; pause when off-screen; skip autoplay under `prefers-reduced-motion`; fallback image on error.
5. Lazy-load everything below the fold. Never autoload large video on slow connections.
6. If Cloudinary is adopted later, isolate it behind the same `SanityImage` / `VideoPlayer` interface so components do not change.

## 8. Enquiry flow

```
EnquiryForm (client)
  → client-side Zod validation
  → POST /api/enquiry
      → server-side Zod validation + sanitization
      → spam checks (honeypot + bot challenge + rate limit)
      → send notification email to configured address
      → (optional) store enquiry in Sanity
      → JSON response { ok, errors? }
  → UI states: idle | submitting | success | error
```

Fields: fullName*, email*, phone, service/photographyType, preferredDate, location, budget, message*. WhatsApp CTA opens `https://wa.me/<number>?text=<encoded prefill>`; the form is always the reliable fallback. Contact links (email, phone, WhatsApp, Instagram) come from `siteSettings`.

**Analytics events** (names fixed so reporting stays consistent): `project_view`, `category_view`, `cta_click`, `enquiry_start`, `enquiry_submit`, `enquiry_error`, `whatsapp_click`, `email_click`, `phone_click`, `instagram_click`. Do not set conversion targets in code; baselines come after launch.

## 9. Studio hosting decision

Default: embed Studio at `/studio` in the same Next.js repo for one deployment and simpler client access. If hosting limits or bundle size become a problem, deploy Studio separately (`sanity deploy`). Record the final decision in `docs/decisions.md`.

## 10. Environments and configuration

- Environments: `local`, `preview` (per PR), `production`.
- All configuration via environment variables; ship `.env.example` with placeholder values only.
- Required variables (names are conventions; keep consistent):
  `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_API_READ_TOKEN`, `SANITY_REVALIDATE_SECRET`, `EMAIL_API_KEY`, `ENQUIRY_TO_EMAIL`, `ENQUIRY_FROM_EMAIL`, `BOT_CHALLENGE_SECRET`, `NEXT_PUBLIC_SITE_URL`, analytics ID.
- Never use `NEXT_PUBLIC_` for secrets.

## 11. SEO structure

- Central `buildMetadata()` helper: title template, description, canonical, Open Graph, Twitter card, with CMS values and site defaults as fallback.
- `sitemap.ts` generated from Sanity (published projects, categories, services, articles).
- `robots.ts`: allow public site; disallow `/studio` and `/api`.
- JSON-LD where relevant: `LocalBusiness`/`Person` on About/Home, `Article` on journal posts, `ImageGallery`/`CreativeWork` on projects.

## 12. Delivery and operations

- Branching: `main` (production) ← feature branches via PR. CI runs typecheck, lint, build.
- Phases follow the PRD: Discovery → Design → Development → Integration → QA → Launch.
- Launch gate: complete the PRD launch checklist (§21), including backups/recovery documentation, client-owned accounts, and CMS walkthrough with a simple update guide in `docs/`.
- Document anything unresolved from the PRD open decisions (art direction, Journal at launch, Cloudinary, hosting, enquiry storage, pricing visibility) in `docs/decisions.md` and ask before implementing assumptions.

## 13. Out of scope (do not build in MVP)

E-commerce/checkout, client proofing/private galleries, booking calendar, payments/deposits, visitor accounts, custom-built CMS.