---
name: oluworld-design-styles
description: Visual design, layout, typography, motion, and UX writing rules for the Oluworld Photography website. Read before building or changing any UI, component, page layout, or copy.
---

# Design Styles — Oluworld Photography Website

Art direction from the PRD: **premium, editorial, timeless, emotional, intimate, and image-led.** The photography is the hero; the interface stays quiet.

> **Status:** The PRD lists final art direction and typography as an *open decision*. Everything marked **Proposed** below is a starting point to implement behind design tokens, so it can change without refactoring components. Confirm with the client before treating it as final.

## 1. Design principles

1. **Photography first.** Large, uncropped-where-possible images. UI never competes with the work.
2. **Restraint.** Spend boldness in one place per page (usually the hero or one project reveal). Everything else is calm and disciplined. Before finishing a page, remove one decorative element.
3. **Curated, not templated.** Layouts should feel composed by an art director: varied image scale, deliberate asymmetry, intentional pauses of whitespace. Avoid a uniform grid of identical cards.
4. **Generous whitespace and rhythm.** Let images breathe; alternate dense and open sections.
5. **Clarity of path.** Browsing → project → enquiry should always be obvious without noisy UI.
6. **Content, not layout, is editable.** Design for flexible content (any aspect ratio, short or long titles, missing optional fields) inside fixed, robust containers.

## 2. Avoid these generic tells

Do not default to any of the following unless the client asks for it:

- A cream background with a terracotta/clay accent and high-contrast serif.
- Near-black page with a single acid-green or vermilion accent.
- Every section opening with a tracked-out ALL-CAPS eyebrow label.
- Meta strings joined by middle dots (`Wedding · Lagos · 2026`), spaced em-dash labels (`WEDDING — Lagos`), or `→` appended to every link and button.
- Numbered markers (`01 / 02 / 03`) on content that is not a real sequence.
- Content chopped into identical rounded cards with the same soft grey shadow.
- Gradient washes as decoration.
- Highlighting a single word in every headline with italics or a color.
- Fade-and-slide-up on every section and hover transforms on every card.

## 3. Color (Proposed)

The palette should support the photographs: neutral or warm-neutral, low chroma, with one rare accent. Define as CSS variables / Tailwind theme tokens; never hard-code hex values in components.

| Token | Role | Proposed value |
| --- | --- | --- |
| `--color-paper` | Page background (light) | `#ECEBE8` |
| `--color-ink` | Primary text, dark sections | `#1C1B19` |
| `--color-stone` | Secondary text, captions | `#6F6C66` |
| `--color-ash` | Borders, dividers, disabled | `#CBC8C2` |
| `--color-bone` | Raised surface / form fields | `#F6F5F3` |
| `--color-accent` | Rare emphasis: focus ring, active nav, key CTA hover | `#7A2E2B` (muted oxblood) |

Rules:
- Support light and dark sections by swapping tokens; image galleries may sit on `ink` for a cinematic feel.
- Text contrast must meet WCAG AA (4.5:1 body, 3:1 large text and UI components). Test `stone` on `paper`.
- The accent appears sparingly (one primary CTA per view, focus states, active states). Never as a large fill.
- Never overlay text on images without a verified contrast treatment (scrim or placement in a calm area).
- Photography decides final tone; do not tint or filter client images with CSS.

## 4. Typography (Proposed)

Pair an expressive display face with a readable modern text face. Load via `next/font` with `display: swap` and fallback stacks.

| Role | Proposed family | Notes |
| --- | --- | --- |
| Display / headings | Instrument Serif (alternatives: Gloock, Fraunces) | Large, light-feeling; used for hero, project titles, section headings |
| Text / UI | Figtree (alternatives: DM Sans, Instrument Sans) | Body, nav, forms, captions |

Rules:
- Two families maximum. Use weight and size for hierarchy, not extra fonts.
- Fluid type scale with `clamp()`, defined as tokens (e.g. `text-display`, `text-h1`, `text-h2`, `text-body`, `text-small`). Hero display can be very large; body 16–18px minimum.
- Body line length under ~70 characters; serif text slightly more line-height than sans.
- Headings use sentence case. Reserve uppercase for nothing in particular; avoid tracked-out caps labels.
- Letter-spacing: tighten large display slightly, leave body at default.
- Never use more than one `h1` per page; keep a logical heading order.
- CMS text is rendered into fixed typographic styles. Editors cannot change fonts or sizes.

## 5. Layout and spacing

- Spacing scale on a 4px base (4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192). Section spacing uses the larger steps.
- Container: wide, with generous side margins on desktop; full-bleed allowed for hero and gallery moments. Content columns stay readable.
- 12-column grid on desktop, 6 on tablet, 4 on mobile. Use the grid to place images at *varied* spans and offsets for editorial rhythm.
- Breakpoints: mobile (default) → `sm` 640 → `md` 768 → `lg` 1024 → `xl` 1280 → `2xl` 1536.
- Prevent horizontal overflow at every width. Test at 320px.
- Corner radius: default **0–2px** for photography (images are never rounded unless a specific component calls for it); inputs and buttons may use a small consistent radius. Use one radius token per component class, not one value everywhere.
- Shadows: avoid. Separate with whitespace, tone, or a single hairline where structure genuinely needs it.
- Alignment: left-aligned text by default; center only for short hero or closing statements.

## 6. Page patterns

**Home**
1. Hero: full-viewport image or video with headline, one supporting line, and 1–2 CTAs. Poster/fallback required for video. Separate mobile media supported.
2. Featured work: a curated, asymmetric arrangement of 3–6 projects (varying image sizes), linking to project pages.
3. Portfolio categories: Wedding, Engagement, Fashion, Corporate Portraits, Photoshoot Sessions, presented as image-led entries.
4. About preview: portrait plus short story and link.
5. Services or key offerings: brief, link to Services.
6. Testimonials (if available).
7. Closing enquiry CTA.

**Portfolio index / category**: image-led project list with cover, title, category. Category switching via nav dropdown, landing page, or filter. Keep filters visually minimal.

**Project detail**: title, category, optional date/location, story, gallery (mixed ratios in curated order), optional video, related projects, enquiry CTA. Gallery order follows the CMS order exactly.

**About**: large portrait, biography, philosophy, approach, optional client list and CTA.

**Services**: overview, then each service with cover media, description, sample work, CTA, and optional packages only when enabled in the CMS.

**Contact**: enquiry form plus direct links (WhatsApp, email, phone, Instagram). Short, reassuring, minimal copy.

## 7. Components

**Navigation**
- Unobtrusive header; transparent over hero where contrast allows, solid after scroll if needed.
- Mobile: full-screen or slide-over menu with large touch targets (≥44×44px), focus trap, `Esc` to close.
- Active item clearly indicated without relying on color alone.
- Persistent but quiet enquiry CTA, always reachable on mobile.

**Buttons and links**
- Two or three variants: primary (filled), secondary (outlined/underlined), text link. One primary per view.
- Visible `:focus-visible` ring using the accent token, never removed.
- Labels state the action: "Book a session", "View project", "Send enquiry".

**Gallery and lightbox**
- Preserve each image's native aspect ratio; use fixed-ratio containers only where the layout requires it, with `object-fit` and hotspot-aware `object-position`.
- Lightbox: dark ink background, image centered and maximized, close/previous/next controls, keyboard (`Esc`, `←`, `→`), swipe on touch, caption and counter if present, focus trap and return.
- Lazy-load; show a blur placeholder from image metadata.

**Forms**
- Visible labels (not placeholder-only), helper text where needed, clear required marks.
- Inline validation on blur/submit; errors say what is wrong and how to fix it.
- States: idle, submitting (disabled with progress indication), success (clear confirmation and next step), error (retained input and a fallback contact link).
- Fields: full name*, email*, phone, service type, preferred date, location, budget, message*.

**Video**
- Poster always; muted autoplay only in hero if used; sensible controls in galleries; never force audio; skip autoplay under reduced motion.

## 8. Motion

- Purposeful, calm, and slow enough to feel premium (typically 250–600ms, ease-out curves).
- Prefer **one** orchestrated moment per page (e.g. hero reveal on load or project-to-project transition). Do not animate every section on scroll.
- Respond to user action: menu open, lightbox open/close, form state changes, image hover on portfolio entries (subtle).
- Never animate in a way that delays seeing photography or causes layout shift.
- Honor `prefers-reduced-motion`: replace movement with instant or opacity-only changes; disable autoplay video.

## 9. Imagery rules

- Use responsive images only (see `code-styles.md`). Maintain intrinsic dimensions to avoid layout shift.
- Provide art-directed mobile crops through CMS focal points or optional separate mobile media.
- Display captions in `stone` at small size, aligned to the image edge.
- Every image has either meaningful alt text from the CMS or is explicitly decorative.
- Placeholders during build use neutral tonal blocks, not stock imagery that could ship by accident.

## 10. Writing and microcopy

- Write for the visitor: plain words, active voice, sentence case, no filler. Describe what things are or do rather than selling.
- Buttons say what happens. "Send enquiry," not "Submit." Keep action names consistent through a flow ("Publish" → "Published").
- Errors explain what went wrong and what to do next; they do not apologize or blame. Example: "Enter a valid email address, like name@example.com."
- Empty states invite action ("No articles yet. Check back soon." or hide the section entirely).
- Photographer's voice on About: personal, warm, confident. Keep UI chrome neutral.
- Do not invent testimonials, client names, prices, or statistics. Placeholder copy must be obviously marked and replaced before launch.

## 11. Responsive requirements

- Design and test at 320, 375, 768, 1024, 1280, and 1536px widths.
- Touch-friendly targets, no hover-only interactions, no horizontal scrolling.
- Art-directed crops and gallery behavior on mobile (e.g. single-column stacking, swipeable lightbox).
- Keep the enquiry CTA reachable on mobile at all times.
- Test image and video behavior under throttled network conditions.

## 12. Accessibility baseline

- WCAG 2.2 AA target: contrast, focus visibility, keyboard operability, text resizing to 200%, target size.
- Logical reading order, landmarks, skip link to main content.
- Reduced-motion and reduced-data considerations (no heavy autoplay).
- Forms: programmatic labels, `aria-describedby` for errors, focus management on submit result.

## 13. Design handoff checklist

- [ ] Tokens (color, type, spacing, radius, motion) defined in Tailwind theme and documented
- [ ] Home, Portfolio, Category, Project, About, Services, Contact designed at mobile and desktop
- [ ] Gallery and lightbox behavior approved
- [ ] Hero video and fallback behavior approved
- [ ] Empty, loading, and error states designed
- [ ] Contrast and focus states verified
- [ ] Open art-direction decisions confirmed with the client and recorded in `docs/decisions.md`