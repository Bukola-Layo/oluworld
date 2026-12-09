---
name: oluworld-code-styles
description: Coding conventions for the Oluworld Photography website (Next.js, TypeScript, Tailwind, Sanity). Read before writing or reviewing any code, schema, query, or component.
---

# Code Styles — Oluworld Photography Website

Applies to all code in the repo, including AI-generated code. Pair with `architecture.md`, `design-styles.md`, and `security.md`.

## 1. General rules

- Prefer clarity over cleverness. Write code a new developer can follow without a guide.
- Small, single-purpose functions and components. If a file passes ~200 lines, consider splitting it.
- No dead code, no commented-out blocks, no leftover `console.log`.
- Do not add dependencies casually. Justify each new package (size, maintenance, alternatives) in the PR description.
- Do not hard-code content (copy, URLs, phone numbers, emails). Content comes from Sanity or `siteSettings`.
- Follow the PRD scope. Do not build non-goals (e-commerce, proofing, booking, payments, accounts).

## 2. TypeScript

- `strict: true`. Avoid `any`; use `unknown` and narrow. If `any` is unavoidable, add a comment explaining why.
- Generate or hand-write types for Sanity query results; do not cast query results blindly.
- Use `type` for unions and object shapes; `interface` only when extension is needed.
- Prefer `const`, early returns, and exhaustive `switch` handling (`never` check) for unions such as category slugs.
- Validate all external input (forms, webhooks, query params) with Zod; infer types from schemas (`z.infer`).
- Use path aliases (`@/components/...`, `@/lib/...`); no deep relative imports (`../../../`).

## 3. Naming and files

| Item | Convention | Example |
| --- | --- | --- |
| Components | PascalCase file and export | `ProjectCard.tsx` |
| Hooks | `use` prefix, camelCase | `useLightbox.ts` |
| Utilities, lib files | kebab-case | `build-metadata.ts` |
| Route folders | kebab-case | `corporate-portraits` |
| Constants | `SCREAMING_SNAKE_CASE` | `MAX_MESSAGE_LENGTH` |
| Sanity types | camelCase `_type` names | `project`, `siteSettings` |
| Boolean variables | `is/has/can/should` prefix | `isFeatured` |
| Event handlers | `handle` + Action | `handleSubmit` |

- One exported component per file. Co-locate a component's tests/styles with it when applicable.
- Named exports for components and utilities; default exports only where Next.js requires them (`page.tsx`, `layout.tsx`, `route.ts` handlers, config).

## 4. React and Next.js

- **Server Components by default.** Add `"use client"` only for interactivity (lightbox, nav toggle, form, video controls) and keep client components small and leaf-level.
- Fetch data in Server Components or route handlers, never in `useEffect`.
- Pages compose sections; sections receive typed props, they do not fetch unrelated data.
- Use `next/link` for internal links, `next/image` (via `SanityImage`) for images, `next/font` for fonts. Never use raw `<img>` for CMS images.
- Use `generateMetadata` for dynamic routes with the shared `buildMetadata()` helper.
- Handle missing data: unknown slug → `notFound()`; optional fields render nothing (no empty wrappers, no "undefined").
- Provide `loading.tsx` and `error.tsx` where data fetching can fail or be slow.
- Avoid prop drilling beyond two levels; use composition. Avoid global state libraries unless a real need appears. Lightbox state stays local.
- Keys in lists must be stable IDs (`_key`, `_id`), never array indexes for reorderable content.
- No `dangerouslySetInnerHTML` except for JSON-LD scripts built from trusted data (see `security.md`).

## 5. Tailwind CSS

- Use design tokens from the theme (colors, fonts, spacing, radii) — no arbitrary hex values or magic pixel numbers in class strings. If a value recurs, add a token.
- Mobile-first: base styles for mobile, then `sm:`, `md:`, `lg:`, `xl:` overrides.
- Order classes consistently (layout → box → typography → color → effects → state → responsive). Use the Prettier Tailwind plugin to enforce it.
- Extract repeated patterns into components, not `@apply` chains. Limit `@apply` to base element styles in `globals.css`.
- Use `cn()` (clsx + tailwind-merge) for conditional classes.
- Never rely on `!important`.
- Respect motion preferences with `motion-safe:` / `motion-reduce:` variants.

## 6. Sanity (schemas and queries)

**Schemas**
- Define each type in its own file under `sanity/schemaTypes/`, using `defineType` / `defineField` / `defineArrayMember`.
- Give every field a human `title`, plain-language `description` (no jargon), and `validation` where it matters.
- Require `alt` on images that carry meaning; allow an explicit "decorative" toggle where appropriate.
- Set `initialValue`, `orderings`, and `preview` (title + media) so the Studio list is readable.
- Singletons are configured in `structure.ts` and excluded from the "new document" menu.
- Do not add layout, font, color, or spacing fields.

**GROQ**
- Keep queries in `lib/sanity/queries/` as named, exported constants using `groq` tagged templates.
- Project only needed fields; avoid `{ ... }` spreads of whole documents.
- Always filter out unpublished/draft content in public queries (`!(_id in path("drafts.**"))` or use the published perspective).
- Parameterize values (`$slug`); never string-concatenate user input into a query.
- Include image `asset->{ _id, url, metadata{ dimensions, lqip } }` and `hotspot`/`crop` for rendering.
- Order explicitly (`order(order asc)`, `order(_createdAt desc)`).

## 7. Forms and API routes

- Define one Zod schema per form in `lib/validation/`; share it between client and server.
- API route handlers: validate method, parse body safely, validate with Zod, return typed JSON `{ ok: boolean, errors?: Record<string,string> }`, and use correct status codes (`400`, `403`, `429`, `500`).
- Never leak internal error messages or stack traces to the client; log server-side.
- Forms must show loading, success, and error states, disable the submit button while sending, and move focus to the success message or first error.
- Labels use `<label htmlFor>`; errors use `aria-describedby` and `aria-invalid`.

## 8. Accessibility in code

- Semantic HTML first (`header`, `nav`, `main`, `section`, `article`, `footer`, `button`, `a`). One `h1` per page and a logical heading order.
- Every meaningful image gets `alt` from the CMS; decorative images use `alt=""`.
- Interactive elements are reachable and operable by keyboard with a visible `:focus-visible` style.
- Lightbox: focus trap, `Esc` to close, `←`/`→` for previous/next, `aria-modal`, `aria-label` on controls, return focus to the trigger on close, lock body scroll.
- Video: captions/controls where relevant, never force audio, respect `prefers-reduced-motion`.
- Do not use `div`/`span` as buttons or links.

## 9. Performance rules

- Only the above-the-fold hero image gets `priority`; everything else lazy-loads.
- Always provide width/height (or aspect-ratio containers) to prevent layout shift.
- Provide accurate `sizes` for responsive images; never ship full-resolution originals to small screens.
- Dynamic-import heavy client code (lightbox, video player) so it does not block first paint.
- Avoid large client bundles: no animation or UI libraries without justification. Prefer CSS transitions; if a motion library is approved, scope it to specific components.
- Do not load video eagerly; use poster + `preload="metadata"` or `none`.

## 10. Error handling and logging

- Fail gracefully: broken media shows a fallback, a missing optional section is skipped, a CMS error shows `error.tsx`, not a blank page.
- Log server errors with context (route, content ID) but never log personal data from enquiries beyond what is required.
- No silent `catch {}` blocks. Handle, rethrow, or log with intent.

## 11. Comments and documentation

- Comment *why*, not *what*. Document non-obvious decisions, workarounds, and PRD references (e.g. `// PRD FR-02: video must have fallback image`).
- Keep `README.md` current: setup, scripts, env vars, deployment, CMS access.
- Maintain `docs/editor-guide.md` (plain-language CMS guide for the photographer) and `docs/decisions.md` (open decisions and outcomes).

## 12. Tooling and workflow

- ESLint (Next.js + TypeScript + jsx-a11y rules), Prettier (with Tailwind plugin), and `tsc --noEmit` must pass before merge.
- Commit messages: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `perf:`, `test:`).
- Branch names: `feat/portfolio-gallery`, `fix/enquiry-validation`.
- PRs are small and focused, link the PRD requirement (e.g. FR-03), and include screenshots for UI changes at mobile and desktop widths.
- Test priorities: Zod schemas and enquiry route (unit/integration), GROQ query shapes (type checks), lightbox keyboard behavior and enquiry form (component/e2e), plus manual QA on real devices before launch.

## 13. Definition of done (per change)

- [ ] Meets the linked PRD requirement and acceptance criteria
- [ ] Typecheck, lint, and build pass
- [ ] Works at mobile, tablet, and desktop widths with no horizontal overflow
- [ ] Keyboard and screen-reader basics verified
- [ ] No layout shift or unoptimized media introduced
- [ ] No secrets, hard-coded content, or unvalidated input
- [ ] Content stays editable via the CMS where the PRD requires it