---
name: oluworld-security
description: Security rules for the Oluworld Photography website covering CMS access, enquiry form, API routes, secrets, headers, media, dependencies, and operations. Read before touching auth, forms, API routes, environment variables, webhooks, or deployment.
---

# Security — Oluworld Photography Website

The site is a public portfolio with one write path from visitors (the enquiry form) and one privileged path for the owner (Sanity Studio). Keep the attack surface small, validate everything that crosses a trust boundary, and keep secrets out of the code and the browser.

PRD references: §10 FR-09 (enquiry), §11 (CMS), §15.4 (security and reliability), §19 (risks), §21 (launch checklist).

## 1. Trust boundaries

| Boundary | Trust level | Controls |
| --- | --- | --- |
| Visitor browser → Next.js | Untrusted | Server-side validation, rate limiting, bot protection, CSP |
| Enquiry form → `/api/enquiry` | Untrusted input | Zod validation, sanitization, spam checks |
| Sanity webhook → `/api/revalidate` | Semi-trusted | Signature verification, secret, idempotent handler |
| Sanity content → rendered pages | Semi-trusted (editor-authored) | Escape by default, sanitize rich text, no raw HTML |
| Studio users → Sanity | Authenticated | Auth, roles, least privilege |
| Server → third parties (email, Sanity API) | Trusted with secrets | Env vars, scoped tokens, server-only |

## 2. Secrets and configuration

- All secrets live in environment variables managed by the hosting provider and Sanity project settings. Never commit secrets, tokens, or real `.env` files. Commit only `.env.example` with placeholders.
- Never prefix secrets with `NEXT_PUBLIC_`. Only the Sanity project ID, dataset, public site URL, and public analytics IDs may be public.
- Use **scoped, least-privilege tokens**:
  - Read token: viewer role only, used server-side for draft preview.
  - No write token in the frontend runtime unless enquiry storage is enabled, and then it is a separate, write-limited token used only in `/api/enquiry`.
- Rotate tokens at launch handover and whenever a collaborator leaves.
- Add secret scanning (GitHub secret scanning or Gitleaks) and block merges on findings.
- Use separate values for local, preview, and production. Preview deployments must not use production write tokens.

## 3. Sanity Studio and CMS access

- Studio requires authentication through Sanity (SSO/Google/GitHub or email). Do not build custom auth.
- **Roles (least privilege):**
  - *Owner/Administrator*: the photographer (client-owned account).
  - *Editor*: content only, if the photographer adds an assistant.
  - *Developer*: invited collaborator, can be removed after handover.
- Restrict CORS origins in the Sanity project to the production domain, preview domain pattern, and `localhost` during development. No wildcard origins with credentials.
- Public dataset content is readable by anyone: treat everything in the dataset as public once published. Do **not** store private data (enquiries, personal contact lists, internal notes) in a public dataset. If enquiries are stored, use a **private dataset** or a separate store, never the public content dataset.
- Draft content must never render on public routes. Preview uses Sanity draft mode on a protected route and token-authenticated fetches.
- Protect `/studio` from indexing (`robots` disallow and `noindex`). Consider an additional hosting-level protection if embedded.
- Enable 2FA for the photographer's Sanity, GitHub, hosting, domain registrar, email, and analytics accounts. Document this in the handover guide.
- Destructive actions: confirm in the UI, and keep Sanity's document history/backups enabled. Do not allow deleting media assets that are still referenced by published content.
- Do not expose fields that allow editors to inject scripts, custom HTML, or arbitrary CSS.

## 4. Enquiry form and `/api/enquiry`

**Validation**
- Re-validate everything on the server with the same Zod schema as the client. Never trust client validation.
- Rules: `fullName` (required, trimmed, max ~100 chars), `email` (required, valid format, max 254), `phone` (optional, restricted character set, max ~30), `service` (must be one of the known options), `preferredDate` (optional, valid date), `location` (optional, max ~100), `budget` (optional, max ~50), `message` (required, 10–3000 chars).
- Reject unknown fields. Enforce a request body size limit.
- Strip control characters. Treat all values as plain text. Escape when composing HTML email, or send plain-text email.

**Email injection**
- Never place raw user input into email headers (`To`, `From`, `Subject`, `Reply-To`). Strip CR/LF. Use a fixed subject template such as `New enquiry from {sanitizedName}`.
- Recipient and sender addresses come from environment variables, never from the request.
- Set `Reply-To` to the validated visitor email only after validation.

**Spam and abuse**
- Layer defenses: hidden honeypot field, bot challenge (e.g. Cloudflare Turnstile or hCaptcha, verified server-side), minimum-time-to-submit check, and IP-based rate limiting (e.g. 5 requests per 10 minutes per IP).
- Return generic errors for suspected spam; do not reveal which check failed.
- Return `429` with `Retry-After` when rate limited.

**Response and logging**
- Return minimal JSON (`{ ok: true }` or field-level errors). No stack traces or provider error text.
- Log failures server-side with a request ID. Do not log full message bodies, emails, or phone numbers beyond what is needed to debug. Define a retention limit if enquiries are stored.
- If storing enquiries: private dataset only, encrypted in transit, access restricted to the owner, and a documented deletion process.
- Privacy: show a short notice near the form explaining how enquiry data is used. Add a privacy policy page before launch. Comply with applicable data-protection law (e.g. NDPR in Nigeria, and GDPR if serving EU visitors).

**CSRF**
- The endpoint accepts only `POST` with `Content-Type: application/json`. Check `Origin`/`Referer` against the site origin. No cookie-based authentication is used, which limits CSRF exposure; keep it that way.

## 5. Webhook: `/api/revalidate`

- Verify Sanity's webhook signature using the shared secret (`SANITY_REVALIDATE_SECRET`). Reject unsigned or invalid requests with `401` before doing any work.
- Accept `POST` only. Validate the payload shape with Zod. Map `_type` to known cache tags; ignore unknown types.
- Make the handler idempotent and fast. Return `200` with no sensitive details.
- Never allow the request body to choose arbitrary paths or tags beyond an allow-list.

## 6. Output encoding, rich text, and XSS

- Rely on React's default escaping. Do not use `dangerouslySetInnerHTML` with CMS content.
- Render rich text via Portable Text components with an allow-list of blocks and marks (paragraph, headings, lists, bold, italic, links, images). No raw HTML blocks.
- Validate editor-supplied URLs: only `https:`, `http:`, `mailto:`, `tel:`, and site-relative paths. Block `javascript:` and `data:` URLs. Add `rel="noopener noreferrer"` to external links opened in a new tab.
- JSON-LD scripts may use `dangerouslySetInnerHTML` only with `JSON.stringify` output of trusted, server-built objects, with `<` escaped (`\u003c`).
- WhatsApp links are built server- or build-side from `siteSettings` with `encodeURIComponent` on the prefilled text.

## 7. HTTP security headers and CSP

Configure in `next.config` (or middleware):

- `Content-Security-Policy`: default-src `'self'`; `img-src` allowing `'self'`, `data:`, `blob:`, the Sanity CDN (and Cloudinary if adopted); `media-src` same; `script-src` `'self'` plus nonce/hash (avoid `'unsafe-inline'` where feasible); `connect-src` for Sanity and analytics; `frame-ancestors 'none'` (except where the Studio preview requires embedding, scoped to that route); `form-action 'self'`; `base-uri 'self'`.
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (after confirming HTTPS everywhere).
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`: disable camera, microphone, geolocation, and other unused features.
- Redirect HTTP → HTTPS. Use HTTPS-only cookies (`Secure`, `HttpOnly`, `SameSite=Lax` or stricter) for any cookie set, including draft mode.
- Test CSP in report-only mode first, then enforce.

## 8. Media and uploads

- Visitors cannot upload files. The only upload path is Sanity Studio for authenticated editors.
- Restrict Studio file inputs to expected types (images: JPEG, PNG, WebP, AVIF; video: MP4/WebM) and sensible size guidance.
- Serve media from the managed CDN (Sanity or Cloudinary). Use signed URLs only if private assets are introduced later.
- Strip or avoid exposing sensitive EXIF data (especially GPS location) on published images unless the photographer wants it. Confirm this behavior with the media pipeline and document it for the client.
- Provide fallback media for failed image/video loads so a broken asset never exposes error details.

## 9. Dependencies and supply chain

- Commit the lockfile; install with `npm ci` (or equivalent) in CI.
- Enable Dependabot or Renovate; run `npm audit` (or an equivalent scanner) in CI and fix high/critical issues before release.
- Add dependencies sparingly; prefer well-maintained, widely used packages. Review postinstall scripts.
- Pin the Node version. Keep Next.js and Sanity packages updated for security patches.
- Review AI-generated code and suggested packages like any third-party contribution: verify the package exists, is maintained, and is actually needed.

## 10. Hosting, accounts, and access

- Domain registrar, hosting, Sanity, email provider, analytics, and GitHub org are owned by the client; developers are invited collaborators with the minimum role needed.
- Protect `main`: required reviews, status checks (typecheck, lint, build, secret scan), no force pushes.
- Only production builds deploy to the production domain. Preview URLs should not be indexable (`noindex` + `X-Robots-Tag`), and password protection is recommended for unfinished work.
- Confirm hosting limits, environment variable handling, backups, and rollback process before launch (PRD §19 hosting risk).
- Enable DDoS/WAF protections available on the host or via a CDN/DNS proxy; set sensible rate limits on `/api/*`.

## 11. Backups, recovery, and reliability

- Source: GitHub is the code backup. Content: use Sanity's dataset export on a schedule (e.g. weekly `sanity dataset export`) stored in a client-owned location. Media: ensure exported dataset includes assets or maintain a separate original-file archive on the client side.
- Document the restore process in `docs/recovery.md` and test a restore once before launch.
- Provide a rollback path for deployments (previous deployment promotion).
- Monitor uptime and form delivery (alert on repeated `/api/enquiry` failures). Test the enquiry email flow after every provider or DNS change.
- Email deliverability: configure SPF, DKIM, and DMARC for the sending domain so enquiries reach the inbox.

## 12. Privacy and analytics

- Use analytics that minimize personal data. Do not send form contents, names, emails, or phone numbers to analytics events.
- If non-essential cookies or tracking are used, provide a consent mechanism appropriate to the audience and law.
- Add a concise privacy policy covering enquiry data, analytics, and third-party processors (hosting, email, Sanity).
- Honor data deletion requests for stored enquiries.

## 13. Secure development checklist (per change)

- [ ] All external input validated server-side with Zod
- [ ] No secrets in code, logs, client bundles, or commits
- [ ] No raw HTML from CMS rendered; links validated
- [ ] API route restricts methods, checks origin, rate limits, and returns generic errors
- [ ] New dependencies reviewed and justified
- [ ] Headers/CSP still pass after the change
- [ ] Drafts and private data cannot reach public pages
- [ ] Logs contain no personal data beyond necessity

## 14. Pre-launch security checklist

- [ ] Client-owned accounts with 2FA on registrar, hosting, Sanity, GitHub, email, analytics
- [ ] Sanity roles verified; CORS origins restricted; token scopes reviewed; secrets rotated
- [ ] Enquiry form tested: validation, spam checks, rate limiting, email delivery, success/error states
- [ ] Revalidation webhook signature verified; unsigned requests rejected
- [ ] CSP and security headers enforced; HTTPS everywhere; HSTS enabled
- [ ] `/studio` and `/api` not indexed; preview deployments `noindex`
- [ ] Dependency audit clean of high/critical issues
- [ ] Backup and restore tested; recovery doc written
- [ ] SPF, DKIM, DMARC configured
- [ ] Privacy policy published and linked from the enquiry form

## 15. Incident response (lightweight)

1. Contain: revoke the affected token or disable the endpoint (e.g. temporarily remove the form and show direct contact links).
2. Rotate secrets and review access logs for Sanity, hosting, and email.
3. Restore from backup or previous deployment if content or code was altered.
4. Notify the client promptly with what happened, what data (if any) was affected, and next steps. Follow applicable breach-notification requirements.
5. Record the cause and fix in `docs/decisions.md` and add a test or check to prevent recurrence.