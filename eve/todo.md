# Exacta Web Solution Website - Checkbox Execution Plan

Source requirement documents:

- `eve/prd.md`
- `eve/design_doc.md`
- `eve/tech_stack.md`
- `eve/ai_execution_rules.md`

Progress status format:

- `[ ]` means not completed.
- `[x]` means completed and validated.
- Use bold text after unchecked tasks for statuses such as **Awaiting approval**, **In progress**, **Blocked**, **Ready for review**, or **Changes requested**.

Important execution rule:

- Before every new major phase or independent feature, Codex must propose scope and ask for explicit owner approval.
- No implementation task may be marked complete until its acceptance criteria are met and relevant checks have passed.
- Production code must not be started until the proposed phase is explicitly approved.

## Final production optimisation and Netlify deployment

This roadmap tracks the final production brief separately from the historical phases below. Each numbered phase needs owner approval before implementation. The current public enquiry flow opens WhatsApp for the customer to review and send. The public Team page was retired. Admin team records and historical enquiry records are separate features.

### 1. Codebase audit and baseline measurements

- [x] Obtain approval for the read-only engineering audit and its reports.
- [x] Inventory the current working tree, build, routes, data access, permissions and deployment configuration.
- [x] Measure production pages on mobile and desktop and capture responsive evidence.
- [x] Prioritise findings, distinguish measured results from staging dependencies, and submit the [baseline audit](../docs/production-audit.md) for review.
- [x] Owner accepted Phase 1 and approved Phase 2.

### 2. Code quality and architecture optimisation

- [x] Review dependency advisories and apply compatible fixes. Production audit returned zero findings. One moderate development-only minimatch advisory requires an approved major-version update.
- [x] Verify unused packages, exports and selectors against imports, build output and behavioural tests. Remove `react-hook-form`, `@gsap/react` and the retired Team and hero selectors.
- [x] Review public and admin module boundaries, rendering choices and repeated reads. Validate with a clean frozen install, production build, lint, TypeScript, 24 public routes and 16 applicable browser checks. [Phase 2 verification](../docs/production-audit.md#phase-2-verification-on-28-november-2026)

### 3. Frontend performance optimisation

- [x] Obtain owner approval for Phase 3.
- [x] Compare route-level JavaScript, CSS, hydration, long tasks and third-party costs with the Phase 1 baseline and the matching Next.js control.
- [x] Separate route-specific assets, defer offscreen hero playback and portfolio images, and stabilise the mobile hero during font loading.
- [x] Retest all eight routes on mobile and desktop. The final 20 Lighthouse runs, production build and browser regression checks are recorded in the [Phase 3 verification](../docs/performance-report.md#final-phase-3-verification). Mobile LCP on five routes remains above the release target.

### 4. Image, video and font optimisation

- [ ] Optimise responsive variants, image sizes, loading priority and image descriptions while preserving original assets.
- [ ] Measure a hero poster, video delivery and mobile playback policy against the original layout and byte budget.
- [ ] Review font licences, subsetting, fallback metrics and preload choices. Test build reproducibility.

### 5. Responsive design optimisation

- [ ] Address overflow, clipping, spacing, grids and fixed-header collisions at the 19 specified widths.
- [ ] Check portrait, landscape, touch, safe areas, 200% zoom and authenticated admin tables.
- [ ] Compare representative screenshots and verify the mobile menu, forms and footer.

### 6. Animation optimisation

- [ ] Measure the first-visit loader, GSAP reveals and scroll behaviour with motion enabled and reduced.
- [ ] Review teardown, repeated navigation and offscreen playback. Preserve essential content with JavaScript unavailable.
- [ ] Recheck LCP, long tasks and layout shifts after approved adjustments.

### 7. Technical and on-page SEO

- [ ] Verify titles, descriptions, canonical host, headings, favicons, social previews and internal links.
- [ ] Review legacy URLs, redirects, sitemap coverage and separate indexing policies for public, private and preview contexts.
- [ ] Record evidence in the SEO audit, keyword map and redirect map. Obtain approval for substantive copy changes.

### 8. Local SEO and structured data

- [ ] Verify business name, address, contact details, hours, service areas and profiles against owner-approved sources.
- [ ] Align visible details with structured data and consolidate entity references. Review review/rating markup and attribution.
- [ ] Validate representative rendered JSON-LD and document unverifiable claims.

### 9. Backend and database optimisation

- [ ] Review projections, list limits, counts, indexes, request fan-out and feedback retry behaviour.
- [ ] Trace admin-managed content through publication and cache invalidation to a public page in staging.
- [ ] Prepare any migration separately for review and verify private data isolation with authorised fixtures.

### 10. Authentication and security review

- [ ] Reconcile feedback column privileges, account provisioning and settings permissions with the intended role model.
- [ ] Review session handling, redirects, protected actions, export caching, feedback spam controls and analytics payloads.
- [ ] Verify configuration and authorisation with approved staging accounts. Document findings, remediation and retests in the security audit.

### 11. Accessibility optimisation

- [ ] Correct verified contrast, focus, labelling, navigation and form announcement issues.
- [ ] Check keyboard, screen reader, reduced motion, zoom and touch interactions across public and admin workflows.
- [ ] Repeat automated accessibility checks and record manual results.

### 12. Netlify configuration

- [ ] Verify the native Next.js adapter, pnpm install, runtime, build contexts, private cache headers and preview indexing.
- [ ] Document environment variables, GitHub connection, Supabase redirect allowlist, preferred domain, HTTPS, DNS and rollback.
- [ ] Validate an authorised preview with SSR, ISR, actions, image delivery and auth. Obtain separate approval for any live changes.

### 13. Automated and visual regression testing

- [ ] Exercise public routes, mobile navigation, media, WhatsApp validation and moderated feedback across available browser engines.
- [ ] Exercise admin roles, session persistence and CMS workflows with approved staging data.
- [ ] Compare visual references, fix test drift, and record test failures and platform limitations.

### 14. Final production-readiness verification

- [ ] Verify frozen installation, TypeScript, lint, production and Netlify builds, dependency audit and critical flows.
- [ ] Complete the before-and-after performance report, pre-launch checklist, deferred content list and maintenance guide.
- [ ] Obtain owner acceptance, verify backup and rollback, and request production deployment approval only when launch gates pass.
- [ ] After authorised deployment, verify the live domain, HTTPS, routing, caches, indexing, auth and forms. Record field vitals when data exists.

## Current Project Status

- [x] Read `eve/prd.md`
- [x] Read `eve/design_doc.md`
- [x] Read `eve/tech_stack.md`
- [x] Read `eve/ai_execution_rules.md`
- [x] Read previous `eve/todo.md`
- [x] Inspect current repository file structure
- [x] Confirm repository currently contains documentation only
- [x] Convert `todo.md` into checkbox-based execution plan
- [x] Create Git repository or connect existing repository
- [x] Start production development

## Missing Requirements, Conflicts, Credentials, And Assets

### Missing or unresolved requirements

- [ ] Decide final service taxonomy: separate Google Ads and Meta Ads pages or combined advertising page - **Blocked: owner decision required**
- [ ] Decide whether Search Engine Optimisation is a separate service page or grouped with website development - **Blocked: owner decision required**
- [ ] Decide whether WhatsApp notification is included in v1 or future phase - **Blocked: owner decision required**
- [ ] Decide whether cookie notice is required for analytics and marketing pixels - **Blocked: owner decision required**
- [ ] Decide whether two-factor authentication is v1 or future phase - **Blocked: owner decision required**
- [ ] Decide whether blog, city landing pages, PWA support, and smooth scrolling are v1 or future phase - **Blocked: owner decision required**
- [ ] Confirm final homepage hero headline, tagline, and supporting statement - **Blocked: content required**
- [ ] Confirm final service-page copy and SEO keywords - **Blocked: content required**
- [ ] Confirm final metrics for projects, clients, campaigns, websites, and experience - **Blocked: verified numbers required**
- [ ] Confirm legal copy for privacy policy, terms and conditions, and cookie notice if needed - **Blocked: legal content required**

### Missing assets

- [ ] Provide official high-resolution logo
- [ ] Provide SVG or vector logo
- [ ] Provide white logo variation
- [ ] Provide dark logo variation
- [ ] Provide black-and-white logo variation
- [ ] Provide horizontal logo variation
- [ ] Provide square or icon-only logo if available
- [ ] Provide favicon or approve favicon creation
- [ ] Provide branded Open Graph image or approve creation
- [ ] Provide hero visual, licensed stock, original photograph, or custom render direction
- [ ] Provide team photograph for Utsov Roy
- [ ] Provide team photograph for Drish Chakraborty
- [ ] Provide team photograph for Sujoy Halder
- [ ] Provide director photograph for Priyanka Arya
- [ ] Provide director message and optional signature image
- [ ] Provide office photographs if required
- [ ] Provide portfolio screenshots, videos, client logos, results, and publish permissions
- [ ] Provide testimonial or feedback content approved for public use

### Missing credentials and external access

- [ ] Provide or create GitHub repository access
- [x] Provide Supabase project URL and anon key
- [ ] Provide Supabase service role key for server-only use
- [ ] Provide Cloudinary cloud name, API key, and API secret
- [ ] Provide Resend API key and verified sender/domain details
- [ ] Provide Cloudflare Turnstile site key and secret key
- [ ] Provide Netlify access and production domain details
- [ ] Provide Google Analytics 4 measurement ID
- [ ] Provide Google Search Console verification method
- [ ] Provide Sentry DSN if production monitoring is included
- [ ] Provide Meta Pixel and Google Ads conversion IDs if marketing tracking is included

### Conflicts and decisions to resolve

- [ ] Resolve file-name mismatch: request mentions `ai_execution_rule.md`, actual file is `ai_execution_rules.md`
- [ ] Resolve PRD service list mismatch: PRD lists both individual Google Ads and Meta Ads pages, while homepage groups them as Google and Meta Advertising
- [x] Resolve tech version risk: verified and installed Next.js 16 and React 19; Node 24 compatibility remains tracked separately below
- [ ] Upgrade local runtime from Node 22.14.0 to target Node 24 LTS before production-grade validation - **Blocked: local toolchain update required**
- [x] Install pnpm globally or continue using `npx pnpm@11.13.1` - continuing with the pinned `npx pnpm@11.13.1` workflow
- [ ] Resolve design copy placeholders before production content is considered final
- [ ] Resolve whether navigation uses centered logo layout or standard left-logo layout
- [ ] Resolve whether enquiry form is page-only, modal, slide-in panel, or both page and modal
- [ ] Resolve whether Cloudinary is mandatory for v1 public media or can be delayed until portfolio/admin upload phase

## Phase 0: Documentation Review And Requirement Validation

### Objective

Validate the source documents, repository state, missing inputs, and first implementation boundary before production development begins.

### Tasks

- [x] Read Product Requirements Document
- [x] Read Technology Stack Document
- [x] Read Design and UI/UX Document
- [x] Read Project To-Do List
- [x] Read AI execution rules
- [x] Inspect repository root
- [x] Identify existing files and folders
- [x] Confirm current repository is not yet initialized as Git
- [x] Identify missing project inputs
- [x] Identify requirement conflicts and owner decisions
- [x] Convert master task list to checkbox format
- [x] Owner accepts updated planning checklist

### Acceptance criteria

- [x] All required documentation has been reviewed
- [x] Current file structure is known
- [x] Missing requirements and assets are listed
- [x] `todo.md` uses Markdown checkbox tasks
- [x] Owner approves moving into Phase 1

## Phase 1: Project Setup And Architecture

### Objective

Create the base Next.js project structure and development foundation without implementing product features yet.

### Tasks

- [x] Propose Phase 1 scope and receive explicit approval
- [x] Decide exact app folder name and repository root strategy
- [x] Initialize Git repository or connect existing remote
- [x] Create base Next.js App Router project
- [x] Configure React and TypeScript
- [x] Configure pnpm package management
- [x] Add `package.json`
- [x] Add `pnpm-lock.yaml`
- [x] Add `.npmrc`
- [x] Add `.nvmrc` or `.node-version`
- [x] Add `tsconfig.json` with strict mode
- [x] Add base `next.config.ts`
- [x] Add root `app/layout.tsx`
- [x] Add root `app/page.tsx` placeholder
- [x] Add root `app/not-found.tsx`
- [x] Add initial `app/error.tsx` if required
- [x] Create `components/` folder
- [x] Create `components/public/` folder
- [x] Create `components/admin/` folder
- [x] Create `components/forms/` folder
- [x] Create `components/animation/` folder
- [x] Create `components/ui/` folder
- [x] Create `features/` folder
- [x] Create `lib/` folder
- [x] Create `emails/` folder
- [x] Create `tests/` folder
- [x] Create `supabase/` folder
- [x] Create `supabase/migrations/` folder
- [x] Create `supabase/seed.sql`
- [x] Create `styles/` folder if separate styles are needed
- [x] Add `.gitignore`
- [x] Add `.env.example` with variable names only
- [x] Add basic README with setup commands
- [x] Configure lint command
- [x] Configure type-check command
- [x] Configure production build command
- [x] Run dependency install
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update this checklist after validation
- [x] Provide Phase 1 completion report

### Relevant files or modules

- `package.json`
- `pnpm-lock.yaml`
- `.npmrc`
- `.nvmrc` or `.node-version`
- `.gitignore`
- `.env.example`
- `README.md`
- `app/`
- `components/`
- `features/`
- `lib/`
- `emails/`
- `tests/`
- `supabase/`
- `next.config.ts`
- `tsconfig.json`

### Dependencies

- Owner approval for Phase 1
- Decision on Git repository handling
- Stable package versions verified at implementation time

### Expected output

- A clean, runnable Next.js + TypeScript foundation matching the approved architecture.

### Acceptance criteria

- [x] Local development server starts
- [x] TypeScript strict mode is enabled
- [x] Lint command passes
- [x] Type-check command passes
- [x] Production build passes
- [x] Folder structure matches the project architecture
- [x] No product feature work is started outside approved scope

## Phase 2: Environment And Dependency Configuration

### Objective

Install and configure approved project dependencies and environment validation.

### Tasks

- [x] Propose Phase 2 scope and receive explicit approval
- [x] Verify latest stable compatible Next.js version
- [x] Verify latest stable compatible React version
- [ ] Verify current Node LTS compatibility - **Blocked: local Node is 22.14.0, target is Node 24 LTS**
- [x] Install Tailwind CSS
- [x] Configure Tailwind CSS
- [ ] Install selected shadcn/ui foundation if approved
- [x] Install GSAP only if animation setup is included in this phase
- [x] Install Supabase JavaScript client
- [x] Install Zod
- [x] Install React Hook Form
- [ ] Install Resend
- [ ] Install React Email if email templates begin in this phase
- [x] Install Playwright if test foundation begins in this phase
- [ ] Install Sentry only if monitoring setup is included in this phase
- [x] Add typed environment variable validation
- [x] Add `NEXT_PUBLIC_SITE_URL` to `.env.example`
- [x] Add Supabase env variable names to `.env.example`
- [x] Add Cloudinary env variable names to `.env.example`
- [x] Add Resend env variable name to `.env.example`
- [x] Add Turnstile env variable names to `.env.example`
- [x] Add Sentry env variable name to `.env.example`
- [x] Document public vs server-only environment variables
- [x] Run dependency audit if available
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 2 completion report

### Relevant files or modules

- `package.json`
- `pnpm-lock.yaml`
- `.env.example`
- `lib/env`
- Tailwind config
- shadcn/ui config if used

### Dependencies

- Phase 1 complete
- Owner approval for dependency additions
- External credential names confirmed

### Expected output

- Approved dependencies installed and environment variables documented without secrets.

### Acceptance criteria

- [x] No unapproved package is installed
- [x] `.env.example` contains names only, no secret values
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes
- [x] Dependency choices remain aligned with the tech stack

## Phase 3: Database And Backend Foundation

### Objective

Create version-controlled Supabase schema, baseline data model, Row Level Security plan, and typed database access.

### Tasks

- [x] Propose Phase 3 scope and receive explicit approval
- [x] Confirm final v1 database tables
- [x] Define table purpose for `profiles`
- [x] Define table purpose for `services`
- [x] Define table purpose for `enquiries`
- [x] Define table purpose for `enquiry_notes`
- [x] Define table purpose for `feedback`
- [x] Define table purpose for `team_members`
- [x] Define table purpose for `portfolio_projects`
- [x] Define table purpose for `portfolio_assets`
- [x] Define table purpose for `site_content`
- [x] Define table purpose for `site_settings`
- [x] Define table purpose for `audit_logs`
- [x] Create initial migration for enum types
- [x] Create migration for `profiles`
- [x] Create migration for `services`
- [x] Create migration for `enquiries`
- [x] Create migration for `enquiry_notes`
- [x] Create migration for `feedback`
- [x] Create migration for `team_members`
- [x] Create migration for `portfolio_projects`
- [x] Create migration for `portfolio_assets`
- [x] Create migration for `site_content`
- [x] Create migration for `site_settings`
- [x] Create migration for `audit_logs`
- [x] Add indexes for slugs, statuses, dates, and foreign keys
- [x] Add constraints for ratings
- [x] Add constraints for required consent
- [x] Add constraints for allowed statuses
- [x] Enable Row Level Security on exposed tables
- [x] Write public read policies for published public content
- [x] Write public insert policy for enquiries if applicable
- [x] Write public insert policy for feedback if applicable
- [x] Write admin read/write policies
- [x] Write role-specific policies for super admin
- [x] Write role-specific policies for content admin
- [x] Write role-specific policies for lead manager
- [x] Create seed data for services
- [x] Create seed data for site settings placeholders
- [ ] Create seed data for team placeholders if approved - **Blocked: owner approval/assets required**
- [ ] Generate Supabase TypeScript database types from live Supabase project - **Blocked: Supabase credentials required**
- [x] Create local Supabase TypeScript database map
- [x] Add Supabase server client helper
- [x] Add Supabase browser client helper if needed
- [x] Add database access conventions to documentation
- [ ] Run migrations in local or dev Supabase environment - **Blocked: Supabase credentials/project access required**
- [x] Validate migrations are reversible or safe
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 3 completion report

### Relevant files or modules

- `supabase/migrations/`
- `supabase/seed.sql`
- `lib/supabase/`
- `lib/types/`

### Dependencies

- Phase 1 complete
- Phase 2 complete if Supabase package is installed there
- Supabase project credentials
- Owner approval for database schema

### Expected output

- Version-controlled database schema with RLS and typed Supabase access.

### Acceptance criteria

- [ ] Migrations run cleanly - **Blocked: Supabase credentials/project access required**
- [x] RLS is enabled on exposed tables
- [ ] Anonymous users cannot read private records - **Blocked: live Supabase RLS validation required**
- [ ] Invalid ratings and statuses are rejected - **Blocked: live database validation required**
- [ ] Database types are generated from live Supabase project - **Blocked: Supabase credentials required**
- [x] Local database type map compiles
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 4: Authentication And Security Foundation

### Objective

Set up secure admin authentication, route protection, role checks, and baseline security helpers.

### Tasks

- [x] Propose Phase 4 scope and receive explicit approval
- [x] Configure Supabase Auth for email/password
- [x] Install and configure `@supabase/ssr`
- [x] Configure Supabase browser client
- [x] Configure cookie-based Supabase server client
- [x] Add Supabase session refresh to the Next.js proxy
- [x] Define admin role constants
- [x] Define active account checks
- [x] Create authentication helper functions
- [x] Create server-side session helper
- [x] Create proxy for protected admin routes using the Next.js 16 middleware convention
- [x] Replace placeholder admin login route with working email/password form
- [x] Create Supabase logout action
- [ ] Add password reset flow placeholder if included - **Blocked: not included in the approved authentication scope**
- [x] Add role validation helper
- [x] Add audit logging helper skeleton
- [x] Add server-only guard for service role usage
- [x] Add security headers baseline
- [x] Add input sanitization helper skeleton
- [x] Add rate-limit helper skeleton if included
- [x] Test logged-out admin route access
- [x] Test successful administrator login
- [x] Test unknown email and invalid credentials response
- [x] Test logged-out protected-route redirect
- [ ] Test missing profile rejection - **Blocked: dedicated Supabase Auth test fixture required**
- [ ] Test active vs inactive account logic - **Blocked: dedicated inactive-profile test fixture required**
- [ ] Test unauthorized role rejection - **Blocked: dedicated unauthorized-role test fixture required**
- [x] Test session persistence after refresh
- [x] Test successful logout
- [x] Test responsive mobile login layout
- [x] Test role guard logic
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 4 completion report

### Relevant files or modules

- `app/admin/login`
- `proxy.ts`
- `features/authentication/`
- `lib/supabase/`
- `lib/security/`
- `lib/audit/`
- `next.config.ts`

### Dependencies

- Supabase schema and profiles table
- Supabase Auth credentials
- Owner approval

### Expected output

- Protected admin route foundation with role-aware server checks.

### Acceptance criteria

- [x] Logged-out users cannot access admin pages
- [x] Protected server actions can verify authentication - cookie session validation, profile lookup and authorization gates implemented and security-tested
- [x] Role helper supports super admin, content admin, and lead manager
- [x] Service role key is never exposed to client code
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 5: Global Design System

### Objective

Implement Exacta's reusable visual foundation for public and admin interfaces.

### Tasks

- [x] Propose Phase 5 scope and receive explicit approval
- [x] Define color CSS variables
- [x] Define typography CSS variables
- [x] Define spacing scale
- [x] Define border radius tokens
- [x] Define surface and border tokens
- [x] Define focus state tokens
- [x] Configure Tailwind theme mapping
- [x] Select final display typeface - Space Grotesk
- [x] Select final body typeface - Manrope
- [x] Configure font loading
- [x] Create global reset and base styles
- [x] Create light theme defaults
- [x] Create dark section defaults
- [x] Create reduced-motion CSS baseline
- [x] Create container and grid utilities
- [x] Create typography utility classes
- [x] Create accessibility-friendly focus styles
- [x] Test base styles on desktop viewport
- [x] Test base styles on mobile viewport
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 5 completion report

### Relevant files or modules

- `app/globals.css`
- Tailwind v4 `@theme` CSS mapping
- `styles/`
- `app/layout.tsx`

### Dependencies

- Phase 1 setup
- Font decision
- Brand token approval

### Expected output

- Exacta design tokens and global styling foundation.

### Acceptance criteria

- [x] Colors match approved navy/yellow/ivory/ink direction
- [x] Typography scales responsively without viewport-width font scaling
- [x] Focus states are visible
- [x] Reduced-motion baseline exists
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 6: Shared UI Components

### Objective

Build reusable, accessible UI primitives and shared public/admin components without completing full pages yet.

### Tasks

- [x] Propose Phase 6 scope and receive explicit approval
- [x] Build primary button component
- [x] Build secondary button component
- [x] Build dark-surface button variant
- [x] Build icon button component
- [x] Build accessible link component if needed
- [x] Build badge/tag component
- [x] Build input component
- [x] Build textarea component
- [x] Build select component
- [x] Build checkbox component
- [x] Build form field wrapper
- [x] Build validation message component
- [x] Build modal/dialog component
- [x] Build tabs component
- [x] Build table shell component
- [x] Build toast or notification component
- [x] Build status badge component
- [x] Build section heading component
- [x] Build star rating display component
- [x] Build icon strategy using one consistent icon system - Lucide React
- [x] Test keyboard navigation for interactive primitives
- [x] Test focus states
- [x] Test mobile touch target sizes
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 6 completion report

### Relevant files or modules

- `components/ui/`
- `components/forms/`
- `components/admin/`
- `components/public/SectionHeading`

### Dependencies

- Design system complete
- Owner approval for any added component library
- `lucide-react` installed for the icon strategy

### Expected output

- Reusable UI components ready for layout and feature work.

### Acceptance criteria

- [x] Components are typed
- [x] Components expose needed variants
- [x] Components are keyboard accessible
- [x] Components have visible focus states
- [x] Components avoid generic public-site template styling
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 7: Shared Layout, Navigation, Footer, And Loading Experience

### Objective

Create the public site shell, navigation behavior, footer structure, and optional logo loader.

### Tasks

- [x] Propose Phase 7 scope and receive explicit approval
- [x] Decide centered logo navigation vs left-logo navigation - Left-logo navigation selected
- [x] Build `MainNavigation`
- [x] Build `MobileNavigation`
- [x] Build service dropdown
- [x] Add sticky or floating scroll behavior
- [x] Add active route indicator
- [x] Add Get in Touch CTA
- [x] Add logo placeholder support
- [x] Ensure logo links to homepage
- [x] Build `Footer`
- [x] Add footer brand area
- [x] Add footer navigation links
- [x] Add footer services links
- [x] Add footer contact section
- [x] Add footer legal links
- [x] Build `BackToTop`
- [x] Build `LogoLoader` if approved
- [x] Ensure loader appears only when appropriate
- [x] Test desktop navigation
- [x] Test mobile navigation
- [x] Test keyboard navigation
- [x] Test logo home link
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 7 completion report

### Relevant files or modules

- `app/(public)/layout.tsx`
- `components/public/MainNavigation`
- `components/public/MobileNavigation`
- `components/public/Footer`
- `components/public/BackToTop`
- `components/public/LogoLoader`

### Dependencies

- Design system
- Shared UI components
- Logo placeholder used until final approved assets are provided
- Left-logo navigation selected for usability and PRD alignment

### Expected output

- Responsive public layout shell with navigation and footer.

### Acceptance criteria

- [x] Navigation works on desktop
- [x] Navigation works on mobile
- [x] Logo links to homepage
- [x] Footer contains required links and contact placeholders
- [x] Keyboard navigation works
- [x] No horizontal overflow
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 8: Homepage Development

### Objective

Build the complete homepage structure using approved content placeholders where final content is missing.

### Tasks

- [x] Propose Phase 8 scope and receive explicit approval
- [x] Build split hero section
- [x] Add hero headline placeholder or approved copy
- [x] Add hero supporting text
- [x] Add primary Start a Project CTA
- [x] Add secondary Explore Our Work CTA
- [x] Add hero media card placeholder
- [x] Add trust indicators if verified data is available - No verified data supplied; placeholders used
- [x] Build performance and trust strip
- [x] Add metric placeholders clearly marked if numbers are missing
- [x] Build service keyword rail
- [x] Build What We Do services overview
- [x] Build How We Work process preview
- [x] Build What We Deliver section
- [x] Build Selected Work preview
- [x] Build Why Choose Exacta section
- [x] Build Meet Our Team preview
- [x] Build Director's Desk preview
- [x] Build Client Feedback preview
- [x] Build Find and Reach Exacta preview
- [x] Build final CTA section
- [x] Add responsive layout for all homepage sections
- [x] Add accessible heading structure
- [x] Add placeholder list for missing content/assets
- [x] Test desktop layout
- [x] Test tablet layout
- [x] Test mobile layout
- [x] Test keyboard navigation through CTAs
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 8 completion report

### Relevant files or modules

- `app/(public)/page.tsx`
- `components/public/home/SplitHero`
- `components/public/home/MetricStrip`
- `components/public/home/ServiceMarquee`
- `components/public/home/ServiceCard`
- `components/public/home/ProcessTimeline`
- `components/public/home/DeliverableTabs`
- `components/public/home/ProjectCard`
- `components/public/home/TeamCard`
- `components/public/home/DirectorMessage`
- `components/public/home/TestimonialCard`
- `components/public/home/ContactPanel`

### Dependencies

- Layout shell
- Public components
- Content and assets or approved placeholders

### Expected output

- Fully structured homepage ready for animation and backend integrations.

### Acceptance criteria

- [x] All homepage sections from PRD/design doc are represented
- [x] Main message appears before hero visual on mobile
- [x] CTAs are visible and accessible
- [x] Missing content is marked as placeholder
- [x] No essential content is hover-only
- [x] No horizontal overflow
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 9: Public Internal Pages

### Objective

Build all required public pages other than the homepage.

### Tasks

- [x] Propose Phase 9 scope and receive explicit approval
- [x] Build About page
- [x] Build Services index page
- [x] Build service detail route
- [x] Build Social Media Marketing and Management page
- [x] Build Google Business Profile Creation and Management page
- [x] Build Google Local Ranking page
- [x] Build Google Ads page if approved as separate
- [x] Build Meta Ads page if approved as separate
- [ ] Build combined Google and Meta Advertising page if approved - **Blocked: owner decision required; separate Google Ads and Meta Ads pages are implemented**
- [x] Build Professional Graphic Design page
- [x] Build Professional Videography page
- [x] Build Website Design and Development page
- [ ] Build Search Engine Optimisation page if approved as separate - **Blocked: owner decision required; SEO is currently grouped with website development**
- [x] Build Our Process page
- [x] Build Portfolio / Our Work page
- [x] Build Case Studies index or dynamic route
- [x] Build case study detail template
- [x] Build Team page
- [x] Build Director's Desk page
- [x] Build Client Feedback page
- [x] Build Contact page
- [x] Build Get in Touch page
- [x] Build Privacy Policy page
- [x] Build Terms and Conditions page
- [x] Build custom 404 page
- [x] Add internal links between related pages
- [x] Add responsive layouts for all pages
- [x] Add accessible heading structure for all pages
- [x] Mark missing content placeholders clearly
- [x] Add Phase 9 browser route validation test
- [x] Test desktop layout for all pages
- [x] Test mobile layout for all pages
- [x] Test navigation between pages
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 9 completion report

### Relevant files or modules

- `app/(public)/about/page.tsx`
- `app/(public)/services/page.tsx`
- `app/(public)/services/[slug]/page.tsx`
- `app/(public)/process/page.tsx`
- `app/(public)/work/page.tsx`
- `app/(public)/case-studies/page.tsx`
- `app/(public)/case-studies/[slug]/page.tsx`
- `app/(public)/team/page.tsx`
- `app/(public)/directors-desk/page.tsx`
- `app/(public)/feedback/page.tsx`
- `app/(public)/contact/page.tsx`
- `app/(public)/get-in-touch/page.tsx`
- `app/(public)/privacy-policy/page.tsx`
- `app/(public)/terms-and-conditions/page.tsx`
- `app/not-found.tsx`
- `components/public/internal/`
- `features/public-content/`
- `styles/internal-pages.css`
- `tests/phase9-public-pages-check.mjs`

### Dependencies

- Homepage and shared layout
- Final or placeholder content approval
- Service taxonomy decision remains partially blocked for combined advertising and standalone SEO pages

### Expected output

- Complete public page architecture.

### Acceptance criteria

- [x] All approved public routes exist
- [x] Service pages have unique content and CTAs
- [x] Legal pages exist
- [x] Navigation links work
- [x] Mobile layouts are usable
- [x] Phase 9 browser route validation passes
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 10: Work Process And Deliverables Detail

### Objective

Refine the process and deliverables experiences into detailed, reusable, conversion-focused sections.

### Tasks

- [x] Propose Phase 10 scope and receive explicit approval
- [x] Build detailed seven-step process timeline
- [x] Add sticky desktop process behavior if approved
- [x] Add simplified mobile process behavior
- [x] Add process deliverables per step
- [x] Build deliverable tabs for Social Media
- [x] Build deliverable tabs for Advertising
- [x] Build deliverable tabs for Website Development
- [x] Build deliverable tabs for Creative Production
- [x] Add clear disclaimers where guarantees are not allowed
- [x] Test interaction with keyboard
- [x] Test mobile non-sticky behavior
- [x] Add Phase 10 browser validation test
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 10 completion report

### Relevant files or modules

- `components/public/process/ProcessDetailTimeline.tsx`
- `components/public/process/DeliverableDetailTabs.tsx`
- `app/(public)/process/page.tsx`
- `features/public-content/site.ts`
- `features/public-content/index.ts`
- `styles/internal-pages.css`
- `tests/phase10-process-deliverables-check.mjs`
- Homepage process/deliverables sections were regression-tested

### Dependencies

- Public components
- Process content
- Service deliverables content

### Expected output

- Clear explanation of how Exacta works and what clients receive.

### Acceptance criteria

- [x] All seven process steps are understandable
- [x] Deliverables are grouped clearly
- [x] No unsupported ranking or result guarantees are present
- [x] Mobile version does not rely on hover or pinning
- [x] Phase 10 browser validation passes
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 11: Portfolio And Case-Study System

### Objective

Create the public portfolio and case-study display foundation before admin content management.

### Tasks

- [x] Propose Phase 11 scope and receive explicit approval
- [x] Define portfolio category list
- [x] Create portfolio data access pattern
- [x] Build project filter UI
- [x] Build project card variants
- [x] Build large editorial project layout
- [x] Add cover image support
- [x] Add muted video preview support if approved
- [x] Build case study hero
- [x] Build case study challenge section
- [x] Build case study strategy section
- [x] Build case study execution section
- [x] Build case study deliverables section
- [x] Build case study results section
- [x] Build case study gallery
- [x] Build case study testimonial area
- [x] Build next project link
- [x] Ensure unpublished projects are hidden
- [x] Ensure only verified results are displayed
- [x] Add Phase 11 browser validation test
- [x] Test filters
- [x] Test project detail links
- [x] Test mobile portfolio grid
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 11 completion report

### Relevant files or modules

- `features/portfolio/`
- `components/public/portfolio/`
- `app/(public)/work/page.tsx`
- `app/(public)/case-studies/page.tsx`
- `app/(public)/case-studies/[slug]/page.tsx`
- `styles/portfolio.css`
- `tests/phase11-portfolio-check.mjs`
- `package.json`

### Dependencies

- Static placeholder portfolio data
- Portfolio assets and permissions remain pending final owner/client input
- Public pages foundation

### Expected output

- Public-facing portfolio and case-study system.

### Acceptance criteria

- [x] Portfolio categories filter correctly
- [x] Project detail pages render
- [x] Unpublished or unapproved projects are not public
- [x] Only verified results are displayed
- [x] Mobile layouts are usable
- [x] Phase 11 browser validation passes
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Direct WhatsApp Enquiry Integration

- [ ] Route public Get in Touch enquiries directly to WhatsApp. **Ready for review**
- The production build, TypeScript, lint, and enquiry checks passed. Browser tests confirmed the handoff on desktop, tablet and mobile viewports, including validation, consent, message encoding, and no website submission.
- Native WhatsApp app launch and message delivery were outside the browser tests. The separate analytics suite could not start its dev server. The broader security suite stopped at the anonymous Supabase published-services read check.
- This owner-approved change supersedes the Phase 12 public enquiry storage, email notifications, and Turnstile requirements. The existing database and admin enquiry history remain available.

## Phase 12: Contact And Enquiry System (Historical Plan)

### Objective

Implement the lead-generation enquiry flow with validation, spam protection, database persistence, and email notifications.

### Tasks

- [x] Propose Phase 12 scope and receive explicit approval
- [x] Decide enquiry form presentation: page, modal, slide-in, or combination - Page form selected for v1
- [x] Build enquiry form UI
- [ ] Add multi-step flow if approved - **Blocked: not approved for v1**
- [x] Add full name field
- [x] Add business name field
- [x] Add phone field
- [x] Add email field
- [x] Add city field
- [x] Add required service field
- [x] Add budget range field
- [x] Add preferred communication method field
- [x] Add project description field
- [x] Add expected start date field
- [x] Add consent checkbox
- [x] Add hidden honeypot field
- [x] Capture source page
- [x] Capture UTM parameters
- [x] Create Zod enquiry schema
- [x] Add client-side validation
- [x] Add server-side validation
- [ ] Add Cloudflare Turnstile widget if credentials are available - **Blocked: Turnstile credentials required**
- [x] Verify Turnstile token server-side - server verifier implemented and locally validated; live credential integration remains tracked separately
- [x] Add rate limiting
- [x] Add duplicate-submission protection
- [x] Generate unique enquiry ID - implemented and locally validated for Supabase submissions
- [ ] Save enquiry to database - **Blocked: Supabase credentials/project access required**
- [x] Create branded internal enquiry email template
- [x] Create branded customer confirmation email template
- [ ] Send internal notification email - **Blocked: Resend credentials and sender/recipient required**
- [ ] Send customer confirmation email if approved - **Blocked: owner approval and Resend credentials required**
- [x] Add success state
- [x] Add error state
- [x] Add loading state
- [ ] Test valid submission - **Blocked: live Supabase credentials required to verify saved enquiry**
- [x] Test required fields
- [x] Test invalid email
- [x] Test invalid phone number
- [x] Test duplicate click
- [ ] Test Turnstile failure - **Blocked: Turnstile credentials required**
- [x] Test database failure path
- [ ] Test email failure path - **Blocked: Resend credentials and live saved enquiry required**
- [x] Add Phase 12 browser validation test
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 12 completion report

### Relevant files or modules

- `components/forms/EnquiryForm`
- `features/enquiries/`
- `lib/security/`
- `lib/email/`
- `emails/`
- `app/(public)/get-in-touch/page.tsx`
- `app/(public)/contact/page.tsx`
- `.env.example`
- `lib/env.ts`
- `tests/phase12-enquiry-check.mjs`
- `package.json`

### Dependencies

- Database schema
- Contact page
- Supabase credentials
- Resend credentials
- Turnstile credentials if enabled
- Customer confirmation approval if confirmation emails should be sent

### Expected output

- Secure, accessible enquiry submission system.

### Acceptance criteria

- [ ] Valid enquiry is saved - **Blocked: Supabase credentials/project access required**
- [x] Required validation works
- [x] Spam protection works where configured
- [ ] Email notifications work - **Blocked: Resend credentials and sender/recipient required**
- [x] Success and error states are clear
- [ ] Enquiries appear in database for admin use - **Blocked: Supabase credentials/project access required**
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 13: Feedback And Five-Star Rating System

### Objective

Implement client feedback collection, internal rating display, and approval-ready testimonial data flow.

### Tasks

- [x] Propose Phase 13 scope and receive explicit approval
- [x] Build star rating input
- [x] Build feedback form UI
- [x] Add client name field
- [x] Add business name field
- [x] Add email or phone field
- [x] Add service used field
- [x] Add rating field
- [x] Add feedback message field
- [x] Add consent to publish checkbox
- [x] Add optional client photograph upload if approved - not included in the approved v1 scope
- [x] Add optional company logo upload if approved - not included in the approved v1 scope
- [x] Create Zod feedback schema
- [x] Add client-side validation
- [x] Add server-side validation
- [x] Add Turnstile if credentials are available - widget hook and server verification are wired and regression-tested; live credentials remain pending
- [x] Add rate limiting
- [x] Save feedback as pending approval
- [x] Calculate approved average rating
- [x] Build approved testimonials display
- [x] Ensure internal rating is not labelled as Google rating
- [x] Add success state
- [x] Add error state
- [x] Test valid feedback submission
- [x] Test missing rating
- [x] Test missing consent
- [x] Test invalid contact field
- [x] Test pending feedback hidden from public display
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 13 completion report

### Relevant files or modules

- `components/forms/FeedbackForm`
- `components/forms/StarRatingInput`
- `features/feedback/`
- `app/(public)/feedback/page.tsx`
- `components/public/TestimonialCard`

### Dependencies

- Feedback table
- Services data
- Spam protection setup
- Media upload decision

### Expected output

- Feedback and internal rating collection system.

### Acceptance criteria

- [x] Feedback is stored in database
- [x] Rating is required
- [x] Consent is required for publication
- [x] Feedback is pending until approved
- [x] Public rating label is accurate
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 14: Admin Dashboard Foundation

### Objective

Build the authenticated admin dashboard shell and overview screen.

### Tasks

- [x] Propose Phase 14 scope and receive explicit approval
- [x] Build admin layout
- [x] Build admin sidebar
- [x] Build admin top bar if needed
- [x] Add protected dashboard route
- [x] Build dashboard statistic cards
- [x] Show total enquiries
- [x] Show new enquiries
- [x] Show contacted enquiries
- [x] Show converted enquiries
- [x] Show closed enquiries
- [x] Show feedback count
- [x] Show average rating
- [x] Show recent submissions
- [x] Show enquiry source summary
- [x] Add loading state
- [x] Add error state
- [x] Test logged-out redirect
- [x] Test authenticated access
- [x] Test role-aware visibility if applicable
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 14 completion report

### Relevant files or modules

- `app/admin/layout.tsx`
- `app/admin/dashboard/page.tsx`
- `components/admin/`
- `features/authentication/`

### Dependencies

- Authentication foundation
- Database queries

### Expected output

- Secure admin dashboard shell and overview.

### Acceptance criteria

- [x] Admin pages are protected
- [x] Dashboard metrics render from database - database query and rendering flow implemented and locally validated; live data verification remains credential-dependent
- [x] Loading and error states exist
- [x] Admin UI is functional and restrained
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 15: Admin Enquiry Management

### Objective

Allow authorized users to view, search, filter, update, note, export, and manage enquiries.

### Tasks

- [x] Propose Phase 15 scope and receive explicit approval
- [x] Build enquiries list page
- [x] Add search by name, business, phone, or email
- [x] Add date filter
- [x] Add service filter
- [x] Add status filter
- [x] Add enquiry detail page or panel
- [x] Show complete enquiry details
- [x] Add internal notes list
- [x] Add internal note creation
- [x] Add status update action
- [x] Add assigned-to update if included
- [x] Add mark as contacted action
- [x] Add mark as converted action
- [x] Add mark as closed action
- [x] Add mark as spam action
- [x] Add export enquiry data action
- [ ] Add delete spam enquiry action if approved - **Blocked: destructive delete flow not approved**
- [x] Add audit log entries for status changes
- [x] Enforce lead manager permissions
- [x] Enforce content admin restrictions
- [x] Enforce super admin permissions
- [x] Test filters
- [ ] Test status update - **Blocked: live Supabase credentials and admin profile required**
- [ ] Test note creation - **Blocked: live Supabase credentials and admin profile required**
- [x] Test unauthorized action rejection - logged-out rejection and authorization gates validated locally
- [x] Test export if implemented - export behavior and no-credential response validated locally
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 15 completion report

### Relevant files or modules

- `app/admin/enquiries/`
- `features/enquiries/`
- `components/admin/`
- `lib/audit/`

### Dependencies

- Admin dashboard foundation
- Enquiry system
- Role permissions

### Expected output

- Complete enquiry management module.

### Acceptance criteria

- [ ] Admin can view enquiries - **Blocked: Supabase credentials/project access required for live records**
- [x] Search and filters work - UI and query behavior implemented and locally validated
- [ ] Status changes persist - **Blocked: Supabase credentials and admin profile required**
- [ ] Notes persist - **Blocked: Supabase credentials and admin profile required**
- [x] Unauthorized users are blocked
- [ ] Audit logs are created for important actions - **Blocked: Supabase credentials and admin profile required**
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 16: Admin Feedback Management

### Objective

Allow authorized users to moderate feedback and publish approved testimonials.

### Tasks

- [x] Propose Phase 16 scope and receive explicit approval
- [x] Build feedback list page
- [x] Add rating display
- [x] Add approval-status filter
- [x] Add service filter
- [x] Add feedback detail view
- [x] Add approve action
- [x] Add reject action
- [x] Add hide action
- [x] Add feature testimonial action
- [x] Add export feedback data action
- [x] Add audit log entries for moderation
- [x] Enforce content admin permissions
- [x] Enforce lead manager restrictions
- [ ] Test approval flow - **Blocked: live Supabase admin profile/session required**
- [ ] Test rejection flow - **Blocked: live Supabase admin profile/session required**
- [x] Test public display after approval - approved-only public query behavior validated locally
- [x] Test hidden feedback not displayed - non-approved feedback exclusion validated locally
- [x] Test unauthorized action rejection - logged-out rejection and authorization gates validated locally
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 16 completion report

### Relevant files or modules

- `app/admin/feedback/`
- `features/feedback/`
- `components/admin/`
- `lib/audit/`

### Dependencies

- Admin dashboard foundation
- Feedback system
- Role permissions

### Expected output

- Feedback moderation and testimonial approval module.

### Acceptance criteria

- [x] Admin can approve feedback - action implemented and locally validated; live persistence remains credential-dependent
- [x] Admin can reject feedback - action implemented and locally validated; live persistence remains credential-dependent
- [x] Featured testimonials can be selected - action implemented and locally validated; live persistence remains credential-dependent
- [x] Only approved testimonials appear publicly
- [x] Unauthorized users are blocked
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 17: Admin Portfolio And Content Management

### Objective

Build the custom CMS areas for portfolio, team, site content, and settings.

Checklist refresh note: completed implementation tasks were verified and checked on July 18, 2026. Linked Supabase read-only checks confirm the CMS tables, required columns and RLS policies are present. Rollback-only live Supabase checks with the existing active `super_admin` profile confirm portfolio, team, site content, site settings, audit log and public content read operations. Cookie-based Supabase admin login, session persistence and logout are now credential-tested; Phase 17 mutation workflows remain tracked separately. Public-page CMS refresh remains blocked because current public pages do not yet consume `site_content`; settings role hardening remains because the database update policy still includes `content_admin` even though the app action is super-admin only.

### Tasks

- [x] Propose Phase 17 scope and receive explicit approval
- [x] Build portfolio admin list
- [x] Build create project form
- [x] Build edit project form
- [ ] Build delete project flow if approved - **Blocked: destructive delete flow not approved**
- [x] Add publish/unpublish toggle
- [x] Add featured toggle
- [x] Add service category selection
- [x] Add case-study fields
- [x] Add project links
- [x] Add portfolio media metadata management
- [x] Build team admin list
- [x] Build add team member form
- [x] Build edit team member form
- [x] Build activate/deactivate team member action
- [x] Build display order update
- [x] Build site content management page
- [x] Add hero headline editing
- [x] Add tagline editing
- [x] Add about content editing
- [x] Add director message editing
- [x] Add service description editing
- [x] Add testimonial content editing if needed
- [x] Add SEO metadata editing for selected pages
- [x] Build settings page
- [x] Add company name setting
- [x] Add logo URL setting
- [x] Add address setting
- [x] Add phone setting
- [x] Add email setting
- [x] Add business hours setting
- [x] Add map URL setting
- [x] Add social links settings
- [x] Add audit logs for content changes
- [x] Add revalidation after public content changes
- [x] Verify linked Supabase CMS schema and RLS policies read-only
- [x] Verify rollback-only live Supabase workflows with active `super_admin` profile
- [x] Test portfolio create/edit
- [x] Test team update
- [x] Test settings update
- [ ] Test public content refresh - **Blocked: public pages do not yet consume `site_content`; database update, public read and revalidation wiring are validated**
- [x] Test unauthorized action rejection
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 17 completion report

### Relevant files or modules

- `app/admin/portfolio/`
- `app/admin/team/`
- `app/admin/content/`
- `app/admin/settings/`
- `features/portfolio/`
- `features/team/`
- `features/services/`
- `lib/audit/`

### Dependencies

- Admin dashboard foundation
- Database schema
- Media upload phase may be required for file uploads

### Expected output

- Lightweight custom CMS for Exacta content.

### Acceptance criteria

- [x] Portfolio entries can be managed
- [x] Team profiles can be managed
- [x] Site settings can be managed
- [ ] Public content can update safely - **Blocked: admin content writes and public reads work, but public pages are not yet wired to `site_content`**
- [ ] Role permissions are enforced - **Ready for review: app gates, super-admin update and anonymous rejection passed; database `site_settings` update policy still allows `content_admin` and needs approved hardening**
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 18: Media Upload And Optimisation

### Objective

Implement optimized media handling for public images, videos, portfolio assets, team photos, and private files.

Checklist refresh note: Phase 18 foundation was completed and validated on July 18, 2026. Cloudinary credentials are still empty, so live image/video upload tests remain blocked; signature generation, validation, optimized delivery helpers, admin metadata wiring and responsive rendering have passed local checks.

### Tasks

- [x] Propose Phase 18 scope and receive explicit approval
- [x] Configure Cloudinary helper
- [x] Create signed Cloudinary upload request action
- [x] Save Cloudinary public ID metadata
- [x] Generate optimized image URLs
- [x] Generate responsive image sizes
- [x] Add video poster support
- [x] Add adaptive video delivery support if needed
- [x] Add Supabase Storage helper for private files if needed
- [x] Validate file type
- [x] Validate file size
- [x] Validate media dimensions if needed
- [x] Add alt text requirement for public media
- [x] Add caption metadata support
- [x] Add display order support
- [ ] Test image upload - **Blocked: Cloudinary credentials and approved test image required; signing and validation are tested**
- [ ] Test video upload or embed flow - **Blocked: Cloudinary credentials and approved test video/embed required; delivery and poster helpers are tested**
- [x] Test invalid file type rejection
- [x] Test oversized file rejection
- [x] Test public page media rendering
- [x] Test mobile media sizing
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 18 completion report

### Relevant files or modules

- `lib/cloudinary/`
- `lib/storage/`
- `features/portfolio/`
- `components/admin/`
- `components/public/`

### Dependencies

- Cloudinary credentials
- Supabase schema for assets
- Admin portfolio/content management

### Expected output

- Secure and optimized media upload/delivery pipeline.

### Acceptance criteria

- [x] Public media uses optimized delivery
- [x] Uploads validate type and size
- [x] Alt text can be stored
- [x] Large videos are not served directly from the app repository
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 19: Animations And Advanced Interactions

### Objective

Add approved animation language using CSS and GSAP while preserving performance, accessibility, and SEO.

### Tasks

- [x] Propose Phase 19 scope and receive explicit approval
- [x] Set up GSAP core
- [x] Set up ScrollTrigger
- [x] Set up `@gsap/react` or equivalent integration
- [x] Create reduced-motion hook/helper
- [x] Create animation cleanup pattern
- [x] Add hero headline reveal
- [x] Add logo loader animation if approved
- [x] Add hero media reveal
- [x] Add metric count-up
- [x] Add service marquee motion
- [x] Add process progress animation
- [x] Add deliverable tab transitions
- [x] Add portfolio reveal animation
- [x] Add team card interactions
- [x] Add director message reveal
- [x] Add footer transition
- [x] Add button microinteractions
- [x] Add card hover interactions
- [x] Avoid excessive scroll hijacking
- [x] Avoid making crawlable content animation-only
- [x] Test reduced-motion mode
- [x] Test mobile performance
- [x] Test desktop performance
- [x] Test animation cleanup across route changes
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 19 completion report

### Relevant files or modules

- `components/animation/`
- `lib/animation/`
- Public components
- `app/globals.css`

### Dependencies

- Public pages and components
- GSAP dependency approval

### Expected output

- Premium motion system aligned with the design document.

### Acceptance criteria

- [x] Animations support content hierarchy
- [x] Reduced-motion users receive safe alternatives
- [x] Animations use performant properties where possible
- [x] Mobile performance is acceptable
- [x] Content remains accessible and crawlable
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 20: SEO Implementation

### Objective

Implement technical SEO, metadata, structured data, sitemap, robots, local SEO, and social preview support.

### Tasks

- [x] Propose Phase 20 scope and receive explicit approval
- [x] Create SEO metadata helper
- [x] Add homepage metadata
- [x] Add about page metadata
- [x] Add service index metadata
- [x] Add service detail metadata
- [x] Add portfolio metadata
- [x] Add case study metadata
- [x] Add team metadata
- [x] Add director metadata
- [x] Add feedback metadata
- [x] Add contact metadata
- [x] Add get-in-touch metadata
- [x] Add legal page metadata
- [x] Add canonical URLs
- [x] Add Open Graph metadata
- [x] Add X/Twitter card metadata
- [x] Add default social preview image support
- [x] Add dynamic sitemap
- [x] Add robots file
- [x] Add structured data for Organization
- [x] Add structured data for LocalBusiness
- [x] Add structured data for ProfessionalService
- [x] Add structured data for Service pages
- [x] Add structured data for Person pages
- [x] Add BreadcrumbList schema
- [x] Add WebSite schema
- [x] Add FAQPage schema where FAQs exist
- [x] Add Review schema only if valid and allowed
- [x] Add breadcrumb UI where suitable
- [x] Add descriptive image alt text support
- [x] Ensure one H1 per page
- [x] Ensure crawlable service links
- [x] Ensure local contact information is visible as text
- [x] Verify no unsupported ranking guarantee claims
- [x] Run SEO checks
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 20 completion report

### Relevant files or modules

- `lib/seo/`
- `app/sitemap.ts`
- `app/robots.ts`
- Public route metadata
- Public page components

### Dependencies

- Public pages complete
- Final or placeholder SEO copy
- Business contact details

### Expected output

- SEO-ready public site foundation.

### Acceptance criteria

- [x] Every public page has unique metadata
- [x] Sitemap includes public pages
- [x] Robots excludes admin routes
- [x] Structured data is valid and truthful
- [x] Contact details are crawlable
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 21: Analytics And Conversion Tracking

### Objective

Add analytics, conversion events, and optional marketing pixels without hurting performance or privacy.

### Tasks

- [x] Propose Phase 21 scope and receive explicit approval
- [ ] Confirm GA4 measurement ID - **Blocked: GA4 measurement ID required**
- [ ] Confirm Search Console verification method - **Blocked: owner must provide verification method or token**
- [ ] Confirm Meta Pixel inclusion - **Blocked: owner decision and pixel ID required**
- [ ] Confirm Google Ads conversion tracking inclusion - **Blocked: owner decision, conversion ID and labels required**
- [ ] Confirm consent/cookie notice requirement - **Blocked: owner/legal decision required**
- [x] Add analytics provider helper
- [x] Track page views
- [x] Track Get in Touch clicks
- [x] Track form starts
- [x] Track successful enquiry submissions
- [x] Track successful feedback submissions
- [x] Track phone clicks
- [x] Track email clicks
- [ ] Track WhatsApp clicks if included - **Blocked: official WhatsApp link/inclusion decision required; event support implemented**
- [ ] Track map direction clicks - **Blocked: official map directions URL required; event support implemented**
- [x] Track service-page visits
- [x] Track portfolio interactions
- [x] Track video engagement if implemented
- [ ] Add Search Console verification - **Blocked: verification token/method required; env metadata support implemented**
- [x] Ensure scripts load non-blocking
- [x] Test analytics debug events
- [x] Test no sensitive form data is sent
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 21 completion report

### Relevant files or modules

- `lib/analytics/`
- `app/layout.tsx`
- Public components with tracked actions

### Dependencies

- Tracking IDs
- Consent decision
- Public pages and forms

### Expected output

- Privacy-conscious analytics and conversion tracking.

### Acceptance criteria

- [x] Page views are tracked
- [x] Key conversions are tracked
- [x] Scripts do not block primary content
- [x] Sensitive personal data is not sent to analytics
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 22: Accessibility Improvements

### Objective

Audit and refine accessibility across public pages, forms, navigation, admin screens, and animations.

### Tasks

- [x] Propose Phase 22 scope and receive explicit approval
- [x] Audit keyboard navigation
- [x] Audit focus states
- [x] Audit semantic HTML
- [x] Audit heading structure
- [x] Audit form labels
- [x] Audit form errors
- [x] Audit color contrast
- [x] Audit reduced-motion behavior
- [x] Audit touch target sizes
- [x] Audit icon button labels
- [x] Audit alt text coverage
- [x] Audit no hover-only essential content
- [x] Audit modal/dialog accessibility
- [x] Audit admin table accessibility
- [x] Fix accessibility issues found
- [x] Test with keyboard only
- [x] Test mobile touch interactions
- [x] Run automated accessibility checks if available
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 22 completion report

### Relevant files or modules

- Public pages
- Admin pages
- `components/ui/`
- `components/forms/`
- `components/public/`
- `components/admin/`

### Dependencies

- Main UI and features implemented

### Expected output

- More accessible public and admin experience.

### Acceptance criteria

- [x] Keyboard users can operate core flows
- [x] Focus states are visible
- [x] Forms have accessible labels and errors
- [x] Reduced-motion behavior is respected
- [x] No major contrast failures remain
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 23: Performance Optimisation

### Objective

Improve load speed, rendering performance, media delivery, animation cost, and bundle size.

### Tasks

- [x] Propose Phase 23 scope and receive explicit approval
- [x] Audit bundle size
- [x] Audit Client Component usage
- [x] Convert unnecessary Client Components to Server Components
- [x] Dynamically import heavy animation code
- [x] Optimize image sizes
- [x] Use modern image formats where possible
- [x] Lazy-load below-the-fold media
- [x] Add video poster images
- [x] Disable heavy background video on low-power mobile if needed
- [x] Optimize font loading
- [x] Minimize third-party scripts
- [x] Add caching/revalidation strategy
- [x] Optimize database queries
- [x] Prevent unnecessary re-renders
- [x] Run Lighthouse on key pages
- [x] Run mobile performance check
- [x] Fix performance regressions
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 23 completion report

### Relevant files or modules

- Public pages
- Media components
- `next.config.ts`
- `lib/supabase/`
- `lib/analytics/`
- Animation components

### Dependencies

- Public site mostly complete
- Final assets or representative optimized assets

### Expected output

- Fast public website that preserves premium visuals.

### Acceptance criteria

- [x] Important pages target Lighthouse Performance 90+
- [x] Accessibility target 90+
- [x] Best Practices target 90+
- [x] SEO target 95+
- [x] No unreasonable media payloads remain
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 24: Security Review

### Objective

Verify authentication, authorization, RLS, headers, validation, secret handling, spam protection, and privacy safeguards.

### Tasks

- [x] Propose Phase 24 scope and receive explicit approval
- [x] Audit environment variable exposure
- [x] Audit service role usage
- [x] Audit admin route protection
- [x] Audit server action authorization
- [x] Audit RLS policies
- [x] Audit public insert policies
- [x] Audit file upload restrictions
- [x] Audit rich text sanitization
- [x] Audit rate limiting
- [x] Audit Turnstile validation
- [x] Audit security headers
- [x] Audit Sentry masking if configured
- [x] Audit no private data in logs
- [x] Audit admin role boundaries
- [x] Test logged-out admin access
- [x] Test unauthorized admin actions
- [x] Test public cannot read private data
- [x] Test form spam protection
- [x] Fix security issues found
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Update checklist after validation
- [x] Provide Phase 24 completion report

### Relevant files or modules

- `proxy.ts`
- `next.config.ts`
- `lib/security/`
- `lib/supabase/`
- Server actions
- Supabase migrations and policies
- Admin routes

### Dependencies

- Auth, forms, admin modules, media upload, and database policies complete

### Expected output

- Security-reviewed application ready for full testing.

### Acceptance criteria

- [x] No secret is exposed client-side
- [x] Admin routes are protected
- [x] Role permissions are enforced
- [x] RLS blocks private data access
- [x] Security headers are present
- [x] Public forms have spam protection where configured
- [x] Type check passes
- [x] Lint passes
- [x] Production build passes

## Phase 25: Complete Testing

### Objective

Run full functional, responsive, browser, admin, form, SEO, accessibility, performance, and security checks.

### Tasks

- [x] Propose Phase 25 scope and receive explicit approval
- [x] Configure Playwright if not already configured
- [x] Write public navigation tests
- [x] Write homepage load test
- [x] Write service pages test
- [x] Write portfolio filter test
- [x] Write enquiry valid submission test
- [x] Write enquiry invalid submission test
- [x] Write feedback valid submission test
- [x] Write feedback invalid rating test
- [x] Write admin login test
- [x] Write admin protected route test
- [ ] Write enquiry status update test - **Blocked: live authenticated admin mutation test data and write approval required**
- [ ] Write feedback approval test - **Blocked: live authenticated admin mutation test data and write approval required**
- [ ] Write portfolio create test - **Blocked: live authenticated admin mutation test data and write approval required**
- [x] Write mobile navigation test
- [x] Write contact links test
- [x] Write logo home link test
- [x] Test Chromium
- [x] Test Firefox
- [x] Test WebKit
- [x] Test Mobile Chrome emulation
- [x] Test Mobile Safari emulation
- [x] Run type check
- [x] Run lint
- [x] Run production build
- [x] Run Playwright test suite
- [x] Run responsive manual QA
- [x] Run accessibility QA
- [x] Run performance QA
- [x] Run security smoke test
- [x] Review browser console for errors
- [x] Fix test failures
- [x] Update checklist after validation
- [x] Provide Phase 25 completion report

### Relevant files or modules

- `tests/`
- Full application
- Test fixtures
- Test environment configuration

### Dependencies

- All core features implemented
- Test data and test environment

### Expected output

- Verified release candidate.

### Acceptance criteria

- [x] Type check passes
- [x] Lint passes
- [x] Production build passes
- [x] Critical Playwright flows pass
- [x] Mobile testing passes
- [x] No critical console errors remain
- [x] No critical accessibility issue remains
- [x] No critical security issue remains

## Phase 26: Preview Deployment

### Objective

Deploy a preview environment for owner review before production.

### Tasks

- [x] Propose Phase 26 scope and receive explicit approval
- [x] Add Netlify deployment configuration
- [x] Add Netlify deployment ignore rules
- [x] Document preview deployment checklist
- [x] Run local Netlify-source production build
- [ ] Connect GitHub repository to Netlify - **Blocked: no Git remote or Netlify project link is configured**
- [ ] Configure preview environment variables - **Blocked: Netlify project access required**
- [ ] Configure preview Supabase project or schema - **Blocked: preview Supabase target and migration approval required**
- [ ] Configure preview Cloudinary settings - **Blocked: Netlify project access and preview Cloudinary values required**
- [ ] Configure preview Resend settings - **Blocked: Netlify project access and preview email values required**
- [ ] Configure preview Turnstile settings - **Blocked: Netlify project access and preview domain keys required**
- [ ] Run preview build - **Blocked: Netlify project link or deploy preview URL required**
- [ ] Apply preview database migrations - **Blocked: explicit SQL approval required before applying migrations**
- [ ] Test preview homepage - **Blocked: preview URL required**
- [ ] Test preview forms - **Blocked: preview URL and environment variables required**
- [ ] Test preview admin login - **Blocked: preview URL and authenticated admin account required**
- [ ] Test preview media rendering - **Blocked: preview URL and Cloudinary values required**
- [ ] Test preview SEO metadata - **Blocked: preview URL required**
- [ ] Share preview URL with owner - **Blocked: preview deployment not available yet**
- [ ] Collect owner feedback - **Blocked: preview URL not available yet**
- [x] Update checklist after validation
- [ ] Provide Phase 26 completion report - **Blocked: preview deployment not available yet**

### Relevant files or modules

- Netlify project settings
- GitHub repository
- Environment variables
- Supabase project

### Dependencies

- Complete testing phase
- Netlify and GitHub access
- Preview credentials

### Expected output

- Reviewable preview deployment.

### Acceptance criteria

- [ ] Preview deployment succeeds - **Blocked: preview deployment not available yet**
- [ ] Preview env variables are configured - **Blocked: Netlify project access required**
- [ ] Core flows work on preview - **Blocked: preview URL required**
- [ ] Owner can review preview URL - **Blocked: preview deployment not available yet**

## Phase 27: Production Deployment

### Objective

Deploy the approved website to the final production domain.

### Tasks

- [ ] Propose production launch and receive explicit deployment approval - **Awaiting approval**
- [ ] Complete pre-deployment checklist
- [ ] Confirm production environment variables
- [ ] Confirm production database migrations
- [ ] Confirm database backup or rollback plan
- [ ] Confirm domain DNS
- [ ] Confirm HTTPS
- [ ] Confirm admin access
- [ ] Confirm enquiry test
- [ ] Confirm email test
- [ ] Confirm feedback test
- [ ] Confirm SEO metadata
- [ ] Confirm sitemap
- [ ] Confirm robots file
- [ ] Confirm analytics
- [ ] Confirm Search Console
- [ ] Confirm responsive testing
- [ ] Confirm browser testing
- [ ] Confirm security review
- [ ] Confirm remaining placeholders list
- [ ] Deploy production build
- [ ] Run post-deployment smoke test
- [ ] Validate final domain
- [ ] Validate admin login
- [ ] Validate form submissions
- [ ] Validate email delivery
- [ ] Validate analytics events
- [ ] Validate social previews
- [ ] Update checklist after validation
- [ ] Provide production deployment report

### Relevant files or modules

- Netlify production settings
- Production domain/DNS
- Production environment variables
- Supabase production project
- Full application

### Dependencies

- Explicit owner approval for production deployment
- Production credentials
- Complete testing and preview acceptance

### Expected output

- Live production Exacta Web Solution website.

### Acceptance criteria

- [ ] Production domain loads over HTTPS
- [ ] Core public pages load
- [ ] Enquiry submission works
- [ ] Feedback submission works
- [ ] Admin login works
- [ ] SEO files are accessible
- [ ] Analytics receives data
- [ ] No critical production issue remains

## Phase 28: Post-Launch Setup And Monitoring

### Objective

Complete search, analytics, monitoring, and post-launch verification.

### Tasks

- [ ] Propose Phase 28 scope and receive explicit approval - **Awaiting approval**
- [ ] Submit sitemap to Google Search Console
- [ ] Verify Search Console ownership
- [ ] Confirm GA4 data collection
- [ ] Confirm conversion events
- [ ] Confirm Sentry error collection if configured
- [ ] Confirm no sensitive data is sent to Sentry
- [ ] Validate Open Graph previews
- [ ] Validate X/Twitter card previews
- [ ] Validate favicon and browser icons
- [ ] Validate Google Maps link
- [ ] Validate social links
- [ ] Monitor first production errors
- [ ] Document production monitoring process
- [ ] Update checklist after validation
- [ ] Provide post-launch report

### Relevant files or modules

- External services
- Production website
- `lib/analytics/`
- `lib/seo/`

### Dependencies

- Production deployment complete
- Analytics and Search Console access

### Expected output

- Monitored and discoverable production site.

### Acceptance criteria

- [ ] Search Console sees sitemap
- [ ] GA4 receives data
- [ ] Social previews render correctly
- [ ] Monitoring is active if configured
- [ ] No critical post-launch error remains

## Phase 29: Documentation And Handover

### Objective

Prepare final operational documentation, access handover, maintenance guidance, and acceptance package.

### Tasks

- [ ] Propose Phase 29 scope and receive explicit approval - **Awaiting approval**
- [ ] Document local setup commands
- [ ] Document environment variables
- [ ] Document folder structure
- [ ] Document database migration process
- [ ] Document admin roles
- [ ] Document enquiry management workflow
- [ ] Document feedback approval workflow
- [ ] Document portfolio update workflow
- [ ] Document team/content update workflow
- [ ] Document media upload workflow
- [ ] Document email configuration
- [ ] Document analytics configuration
- [ ] Document deployment process
- [ ] Document backup and rollback guidance
- [ ] Document testing commands
- [ ] Document known limitations
- [ ] Document future improvements
- [ ] Create final placeholder list
- [ ] Confirm admin credentials handover
- [ ] Confirm repository access handover
- [ ] Confirm Netlify access handover
- [ ] Confirm Supabase access handover
- [ ] Confirm Cloudinary access handover if used
- [ ] Confirm Resend access handover if used
- [ ] Confirm owner final acceptance
- [ ] Update checklist after validation
- [ ] Provide final handover report

### Relevant files or modules

- `README.md`
- Project documentation
- Admin dashboard
- External service access
- `eve/` project docs if maintained

### Dependencies

- Production deployment
- Post-launch setup
- Owner acceptance

### Expected output

- Complete project handover package.

### Acceptance criteria

- [ ] Owner has required admin access
- [ ] Owner has repository and deployment access
- [ ] Setup and maintenance documentation is complete
- [ ] Known limitations are documented
- [ ] Future improvements are documented
- [ ] Final acceptance is recorded
