# Phase 26 Netlify Preview Deployment Checklist

This file records the safe preview-deployment steps for Exacta Web Solution. Do not place secret values in this file.

## Current Status

- Local preview configuration is ready for Netlify.
- The repository currently has no Git remote configured.
- The repository currently has no `.netlify/state.json` link.
- A real preview URL cannot be produced until GitHub and Netlify access are connected.

## Required Preview Environment Variables

Configure these in the Netlify deploy preview context or Netlify UI. Secret values must be marked secret where available.

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `ENQUIRY_NOTIFICATION_EMAIL`
- `ENQUIRY_SEND_CUSTOMER_CONFIRMATION`
- `TURNSTILE_SITE_KEY`
- `TURNSTILE_SECRET_KEY`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
- `NEXT_PUBLIC_META_PIXEL_ID`
- `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID`
- `NEXT_PUBLIC_GOOGLE_ADS_ENQUIRY_CONVERSION_LABEL`
- `NEXT_PUBLIC_GOOGLE_ADS_FEEDBACK_CONVERSION_LABEL`
- `NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT`
- `SENTRY_DSN`

Optional preview-only values:

- `NEXT_PUBLIC_ANALYTICS_DEBUG`
- `NETLIFY_NEXT_SKEW_PROTECTION`

## Preview Setup Steps

1. Push the repository to GitHub.
2. Import the GitHub repository into Netlify as a Next.js project.
3. Confirm Netlify uses pnpm and the `pnpm build` command from `netlify.toml`.
4. Add all required deploy preview environment variables in Netlify.
5. Set `NEXT_PUBLIC_SITE_URL` to the Netlify deploy preview URL after the first deployment, then redeploy.
6. Confirm the linked Supabase project or preview schema has the approved database setup applied.
7. Confirm Cloudinary upload signing variables are present.
8. Confirm Resend sender and notification recipient are present.
9. Confirm Turnstile site and secret keys are for the preview domain.
10. Trigger a preview deployment from a branch or pull request.

## Preview Smoke Tests

Run these on the generated Netlify deploy preview URL:

- Homepage loads with one visible H1.
- Public navigation and footer links work.
- Service detail pages load.
- Portfolio listing and case-study pages load.
- Enquiry form validates invalid input.
- Enquiry form can submit valid test data.
- Feedback form validates invalid input.
- Feedback form can submit valid test data.
- Admin login page loads.
- Protected admin routes redirect when logged out.
- Super admin account can access dashboard after login.
- Portfolio media renders with valid alt text.
- `sitemap.xml`, `robots.txt`, Open Graph image and Twitter image routes load.
- Security headers are present.
- No critical browser console errors appear on the key public pages.

## Known Preview Blockers

- GitHub remote is not configured locally.
- Netlify project is not linked locally.
- Preview URL is not available yet.
- Preview environment variable values must be entered in Netlify, not committed.
- Applying database migrations to preview requires explicit approval before running SQL.
- Live admin write tests require approved test records and explicit write-test permission.

## Local Validation Before Preview

Run these commands before creating or reviewing the preview deployment:

```bash
npx pnpm@11.13.1 typecheck
npx pnpm@11.13.1 lint
npx pnpm@11.13.1 build
npx pnpm@11.13.1 test:e2e
```
