# AGENT.md — Oluworld Photography Website

Instructions for AI coding agents (Antigravity and similar) and human contributors working on this repository. Read this file first, then the four rule files listed below.

## 1. Project in one paragraph

A premium, responsive photography portfolio and enquiry website for Oluworld Photography, built with Next.js, Tailwind CSS, and Sanity CMS. The photographer manages images, videos, projects, homepage content, services, testimonials, and journal posts without a developer. The CMS controls **content only**; layout and visual design stay in code. Source of truth: *Oluworld Photography — Website Redesign PRD v1.0*.

## 2. Rule files (read before acting)

| File | Read it when you are… |
| --- | --- |
| `architecture.md` | Adding routes, schemas, integrations, media handling, caching, or deployment config |
| `code-styles.md` | Writing or reviewing any code, queries, schemas, or components |
| `design-styles.md` | Building or changing UI, layout, typography, motion, or copy |
| `security.md` | Touching forms, API routes, webhooks, env vars, CMS access, headers, or dependencies |

If rules conflict, precedence is: **PRD → security.md → architecture.md → code-styles.md → design-styles.md**. Flag the conflict instead of silently picking one.

## 3. Non-negotiables

1. **CMS controls content, not layout.** Never add Sanity fields for fonts, colors, spacing, grids, or page structure.
2. **Photography is the hero.** Protect image and video quality, performance, and layout stability.
3. **Validate on the server.** Every external input (enquiry form, webhooks, query params) is validated with Zod server-side.
4. **No secrets in code or the browser.** Environment variables only; never `NEXT_PUBLIC_` for secrets.
5. **No hard-coded content.** Copy, contact details, and links come from Sanity or `siteSettings`.
6. **Accessibility is part of done.** Keyboard, focus, alt text, contrast, reduced motion.
7. **Respect scope.** Do not build non-goals: e-commerce, client proofing, booking calendar, payments, visitor accounts, or a custom CMS.
8. **Do not invent facts.** No fake testimonials, clients, prices, statistics, or conversion targets.

## 4. Project map

```
app/            Routes (public site, /studio, /api/enquiry, /api/revalidate)
components/     ui, layout, media, gallery, sections, forms
lib/            sanity (client, queries, types), email, validation, seo, analytics
sanity/         schemaTypes, structure, config
styles/         globals and tokens
docs/           editor-guide.md, decisions.md, recovery.md
```

Primary navigation: Home · Portfolio · About · Services · Journal · Contact.
Portfolio categories: Wedding, Engagement, Fashion, Corporate Portraits, Photoshoot Sessions.

## 5. Scope and phases

- **Phase 1 (MVP):** Homepage, navigation, portfolio index/categories/project pages with galleries, About, Services, enquiry form and direct contact links, Sanity CMS for core content, responsive layouts, image optimization, SEO basics, analytics, deployment.
- **Phase 2:** Journal, testimonials and client showcase, video gallery and cinematic hero, advanced gallery layouts and filters, CMS preview and scheduling, detailed analytics events.
- **Phase 3 (future):** Booking, proofing, image selection, packages and payments, client downloads.

Build Phase 1 completely before starting Phase 2. Keep schemas ready for later phases, but do not build later-phase UI early unless asked.

## 6. Open decisions — do not assume

These are unresolved in the PRD. Ask the user, or record a proposed default in `docs/decisions.md` and mark the code with a `TODO(decision)` comment:

- Final art direction and typography (palette and fonts in `design-styles.md` are **proposed**)
- Whether Journal launches in MVP or Phase 2
- Whether Testimonials and Clients sections are required at launch
- Media delivery: Sanity only or Cloudinary
- Hosting: Vercel or a Hostinger plan that supports Next.js
- Enquiry notification destination, and whether submissions are stored
- Final project/gallery layouts and lightbox behavior
- Whether service packages and pricing are published

## 7. How to work

**Before coding**
1. Identify the PRD requirement (e.g. FR-03) and its acceptance criteria.
2. Read the relevant rule file sections.
3. Inspect existing components, schemas, and queries; reuse before creating.
4. For non-trivial work, state a short plan: files to change, data needed, risks.

**While coding**
- Make small, focused changes. One concern per PR/commit.
- Use Server Components by default; add `"use client"` only where interactivity requires it.
- Use design tokens, shared components (`SanityImage`, `VideoPlayer`, `Gallery`, `Lightbox`, `EnquiryForm`), and typed GROQ queries from `lib/sanity/queries`.
- Handle empty, loading, error, and missing-optional-field states.
- Add or update Zod schemas, types, and tests alongside the change.

**After coding**
Run and report the results of:
```
npm run typecheck
npm run lint
npm run build
```
Then verify at mobile (320–375px), tablet, and desktop widths, with keyboard-only navigation for any interactive change. Summarize what changed, what was tested, and anything left unresolved.

## 8. Do and don't

**Do**
- Ask when requirements are ambiguous or a decision in §6 is involved.
- Keep content editable in the CMS wherever the PRD requires it.
- Use `next/image` via `SanityImage` with correct `sizes`, dimensions, and blur placeholders.
- Write clear, plain-language Studio field labels and descriptions.
- Document new env vars in `.env.example` (placeholders only) and the README.

**Don't**
- Don't commit secrets, tokens, or real `.env` files.
- Don't render raw HTML from the CMS or use `dangerouslySetInnerHTML` for content.
- Don't add dependencies without justification (size, maintenance, alternatives).
- Don't fetch data in `useEffect`, or inline GROQ in components.
- Don't use raw `<img>` for CMS images or load heavy video eagerly.
- Don't use generic template patterns listed in `design-styles.md` §2 (identical card grids, caps eyebrow labels on every section, scroll fade-ins everywhere).
- Don't expose draft content on public routes.
- Don't touch unrelated files, reformat whole files, or rewrite working code without a stated reason.

## 9. Common tasks

**Add a new portfolio category**
1. Add the category document type value or entry in Sanity (no layout fields).
2. Update the category slug union in `lib/` types and navigation data source.
3. Confirm `generateStaticParams`, sitemap, and filters pick it up.
4. Add copy and cover via the CMS, not code.

**Add a new Sanity field**
1. Define it in the schema with `title`, plain-language `description`, and validation.
2. Update the GROQ projection and TypeScript type.
3. Render it with a fallback when empty.
4. Mention it in `docs/editor-guide.md` if editors need to know.

**Change the enquiry form**
1. Update the Zod schema in `lib/validation/` (shared by client and server).
2. Update the form UI with labels, errors, and states.
3. Update `/api/enquiry` handling and the email template (no raw input in headers).
4. Re-test spam protection, rate limiting, success/error states, and email delivery.

**Add or update a page**
1. Keep the route file thin: fetch typed data, compose sections.
2. Use `buildMetadata()` for title, description, canonical, and Open Graph.
3. Confirm responsive behavior, heading order, and image performance.

## 10. Definition of done

- [ ] Meets the PRD requirement and its acceptance criteria
- [ ] Typecheck, lint, and build pass
- [ ] Responsive at mobile, tablet, and desktop with no horizontal overflow
- [ ] Keyboard and basic screen-reader checks pass
- [ ] No layout shift or unoptimized media added
- [ ] No secrets, hard-coded content, or unvalidated input
- [ ] Content remains editable via Sanity where required
- [ ] Docs updated (`README.md`, `docs/editor-guide.md`, `docs/decisions.md`) if behavior or setup changed

## 11. Escalate to the user when…

- A task requires a decision from §6 or conflicts with the PRD.
- Work would add a paid service, a new third-party provider, or a major dependency.
- A change touches authentication, CORS, tokens, webhooks, or data storage of personal information.
- Requirements imply a non-goal (checkout, booking, proofing, payments, accounts).
- You cannot verify something (e.g. hosting limits, email delivery) and would otherwise guess.

## 12. Handover reminders

- Domain, hosting, Sanity, email, analytics, and GitHub accounts are **client-owned**; developers are invited collaborators.
- Before launch, complete the PRD launch checklist and the pre-launch security checklist, document backups and recovery, and give the photographer a CMS walkthrough with a simple update guide.