# TECHNOLOGY STACK DOCUMENT

## Exacta Web Solution — Company Identity Website

---

## COMPANY LOGO

**[INSERT HIGH-RESOLUTION EXACTA WEB SOLUTION LOGO HERE]**

---

**Project Name:** Exacta Web Solution Website Redesign
**Document Type:** Technology Stack and Technical Architecture
**Document Version:** 1.0
**Prepared For:** Exacta Web Solution
**Technical Head:** Utsov Roy
**Recommended Architecture:** Full-stack Next.js application
**Primary Objective:** High performance, premium animation, strong SEO, secure lead management and fast development
**Prepared Date:** July 2026

---

# 1. Document Purpose

This document defines the recommended technologies, development tools, architecture, deployment system and technical standards for rebuilding the Exacta Web Solution company website.

The technology stack has been selected to support:

* Premium Dribbble-inspired design
* Complex but smooth animations
* Fast page loading
* Search engine optimisation
* Service-specific landing pages
* Portfolio images and videos
* Enquiry collection
* Feedback and five-star ratings
* Secure admin login
* Content and portfolio management
* Future expansion
* Easy maintenance
* Reliable deployment

The objective is not to use the maximum number of technologies. The objective is to use a focused stack that provides the best balance between development speed, website quality, security, scalability and long-term maintainability.

---

# 2. Final Recommended Technology Stack

## Core Stack Summary

| Area                  | Recommended Technology                               |
| --------------------- | ---------------------------------------------------- |
| Full-stack framework  | Next.js 16.2 or latest stable Next.js 16.x           |
| Frontend library      | React 19                                             |
| Programming language  | TypeScript                                           |
| Runtime               | Node.js 24 LTS                                       |
| Package manager       | pnpm                                                 |
| Styling               | Tailwind CSS 4                                       |
| UI components         | Custom components with selected shadcn/ui components |
| Advanced animation    | GSAP with ScrollTrigger                              |
| Basic animation       | CSS transitions and transforms                       |
| Database              | PostgreSQL through Supabase                          |
| Authentication        | Supabase Auth                                        |
| Database security     | Supabase Row Level Security                          |
| Public media delivery | Cloudinary                                           |
| Private file storage  | Supabase Storage                                     |
| Form handling         | Next.js Server Actions and React Hook Form           |
| Data validation       | Zod                                                  |
| Transactional email   | Resend                                               |
| Email templates       | React Email                                          |
| Bot protection        | Cloudflare Turnstile                                 |
| Deployment            | Netlify                                             |
| Source control        | GitHub                                               |
| Error monitoring      | Sentry                                               |
| End-to-end testing    | Playwright                                           |
| Website analytics     | Google Analytics 4                                   |
| SEO monitoring        | Google Search Console                                |
| Performance testing   | Lighthouse and PageSpeed Insights                    |

---

# 3. Primary Framework

## 3.1 Next.js 16

The website should be developed using:

**Next.js 16.2 or the latest stable Next.js 16.x release available when development begins.**

Next.js 16.2 includes performance improvements, debugging improvements and more than 200 Turbopack fixes. Next.js 16 introduced further improvements to Turbopack, caching and the framework architecture.

## Why Next.js Is Recommended

The Exacta website needs both a public marketing website and an authenticated admin system. Next.js allows both parts to be developed inside one project.

It supports:

* Server-rendered pages
* Static page generation
* Dynamic pages
* Server Components
* Client Components
* API Route Handlers
* Server Actions
* Dynamic metadata
* Image optimisation
* Sitemap generation
* Open Graph image generation
* Error and loading states
* Secure server-side operations

The App Router uses modern React features such as Server Components, Suspense and Server Functions.

## Recommended Router

Use the:

**Next.js App Router**

The Pages Router should not be used for this new project unless a required third-party package is incompatible with the App Router.

## Architecture Decision

The website will use:

* **Server Components by default**
* **Client Components only where interaction or animation is required**
* **Static generation for service and company pages**
* **Dynamic rendering for admin pages**
* **Server Actions or Route Handlers for form submissions**
* **Incremental revalidation for admin-managed public content**

This approach reduces unnecessary JavaScript on public pages while retaining interactive animations where required.

---

# 4. Frontend Technology

## 4.1 React 19

React will be used through Next.js for:

* Reusable page sections
* Interactive service cards
* Navigation
* Enquiry forms
* Feedback forms
* Admin tables
* Portfolio galleries
* Testimonial sliders
* Team-member interactions
* Animated page elements

The public website should not be built as a fully client-rendered React application. Most content should be rendered through Next.js Server Components, with client-side React added only where needed.

---

## 4.2 TypeScript

The entire project should use TypeScript.

### TypeScript Requirements

The project must enable:

* Strict mode
* Typed component properties
* Typed database records
* Typed form data
* Typed environment variables
* Typed API responses
* Typed authentication roles
* Typed enquiry statuses
* Typed portfolio categories

### Benefits for This Project

TypeScript will reduce errors involving:

* Missing enquiry fields
* Incorrect database values
* Invalid admin roles
* Wrong portfolio categories
* Undefined content
* Incorrect component properties
* Inconsistent status values

No major production module should be written using plain JavaScript unless a third-party integration specifically requires it.

---

# 5. Runtime and Package Management

## 5.1 Node.js 24 LTS

Use:

**Node.js 24 LTS**

Node.js recommends using Active LTS or Maintenance LTS versions for production applications. As of July 2026, Node.js 24 is an LTS release, while Node.js 26 remains in the Current release phase.

The project should not use Node.js 26 in production until it reaches LTS status and all critical dependencies have confirmed compatibility.

## 5.2 pnpm

Use pnpm for dependency management.

### Required Files

* `package.json`
* `pnpm-lock.yaml`
* `.npmrc`
* `.nvmrc` or `.node-version`

The lockfile must be committed to GitHub to ensure consistent installations across local development, testing and production.

pnpm supports Node.js 24 across its currently supported major versions.

---

# 6. Styling and Design System

## 6.1 Tailwind CSS 4

Tailwind CSS should be used for:

* Responsive layouts
* Spacing
* Typography
* Grid and flex layouts
* Design tokens
* Breakpoints
* Hover states
* Focus states
* Reduced-motion conditions
* Admin dashboard styling

Tailwind generates static CSS by scanning project templates and has no browser styling runtime.

## 6.2 CSS Variables

The Exacta design system should use CSS variables for reusable brand values.

### Initial Brand Tokens

```css
:root {
  --color-primary: #090f60;
  --color-accent: #f4e400;
  --color-background: #ffffff;
  --color-surface: #f5f6fa;
  --color-text: #111111;
  --color-muted: #696969;
  --radius-small: 8px;
  --radius-medium: 16px;
  --radius-large: 28px;
}
```

The final values may change after the Dribbble design is reviewed.

## 6.3 shadcn/ui

Selected shadcn/ui components should be used for functional interfaces such as:

* Admin dialog boxes
* Dropdown menus
* Tables
* Tabs
* Forms
* Select fields
* Toast notifications
* Confirmation modals
* Date pickers
* Dashboard charts

shadcn/ui provides accessible, customisable source components that become part of the project code rather than operating as an inflexible black-box component library.

## Important Design Rule

The public-facing website should not look like a standard shadcn template.

The following should be designed as original Exacta components:

* Hero section
* Navigation
* Service cards
* Work-process section
* Portfolio cards
* Team section
* Director’s section
* Footer
* Animated buttons
* Testimonial presentation

shadcn/ui should mainly speed up development of functional components and the admin dashboard.

---

# 7. Animation Technology

## 7.1 GSAP

Use GSAP for advanced website animation.

## Required GSAP Modules

* GSAP Core
* ScrollTrigger
* `@gsap/react` or the official `useGSAP` integration

GSAP ScrollTrigger supports scroll-based triggering, scrubbing, pinning and snapping of animated content.

## Recommended Uses

* Hero headline reveal
* Logo reveal
* Image-mask animations
* Section transitions
* Portfolio reveal
* Horizontal service showcase
* Process timeline
* Team-photo reveal
* Text marquee
* Scroll-progress indicators
* Parallax movement
* Director’s message reveal
* Footer transition

## 7.2 CSS Animation

Use CSS transitions and transforms for lighter interactions such as:

* Button hover effects
* Navigation hover states
* Icon movement
* Card elevation
* Form-focus states
* Small opacity transitions

## 7.3 Technologies Not Required Initially

Do not use GSAP, Motion and multiple smooth-scroll libraries for the same effects.

The recommended approach is:

* CSS for basic effects
* GSAP for advanced sequences
* ScrollTrigger for scroll-based animation

This reduces duplication and keeps animation logic maintainable.

## 7.4 Smooth Scrolling

Use native browser scrolling initially.

GSAP ScrollSmoother or another smooth-scroll layer should only be introduced if the Dribbble reference requires it and testing confirms that it does not affect:

* Mobile usability
* Accessibility
* Keyboard navigation
* Scroll restoration
* Performance

## 7.5 Reduced-Motion Support

All major animations must respect:

```css
@media (prefers-reduced-motion: reduce)
```

Visitors who prefer reduced motion should receive simplified transitions or static content.

---

# 8. Backend and Database

## 8.1 Supabase

Supabase will provide:

* PostgreSQL database
* Authentication
* Storage
* Database APIs
* Row Level Security
* Database functions
* Realtime functionality, if required
* Admin user management

This removes the need to create and maintain a separate Express or NestJS backend for the initial version.

## 8.2 PostgreSQL

PostgreSQL will store:

* Enquiries
* Feedback
* Ratings
* Admin profiles
* Team-member details
* Director’s content
* Portfolio projects
* Portfolio categories
* Client testimonials
* Website content
* Contact details
* Social links
* Audit logs
* SEO metadata

## 8.3 Supabase Row Level Security

Row Level Security must be enabled on all exposed application tables.

Supabase RLS can be combined with Supabase Auth to restrict database rows based on the authenticated user and their permissions.

## 8.4 Database Access Strategy

Use:

* Supabase JavaScript client
* Generated TypeScript database types
* SQL migrations
* Database functions only where they simplify complex operations

A separate ORM is not necessary for the first version.

Avoiding an additional ORM will:

* Reduce dependencies
* Reduce configuration
* Keep Supabase features directly accessible
* Speed up development
* Simplify RLS implementation

---

# 9. Proposed Database Tables

## 9.1 `profiles`

Stores admin users.

Suggested fields:

* `id`
* `full_name`
* `email`
* `role`
* `avatar_url`
* `is_active`
* `last_login_at`
* `created_at`
* `updated_at`

## 9.2 `enquiries`

Stores Get in Touch submissions.

Suggested fields:

* `id`
* `enquiry_number`
* `full_name`
* `business_name`
* `phone`
* `email`
* `city`
* `service_id`
* `budget_range`
* `preferred_contact_method`
* `project_description`
* `expected_start_date`
* `status`
* `source_page`
* `utm_source`
* `utm_medium`
* `utm_campaign`
* `assigned_to`
* `created_at`
* `updated_at`

## 9.3 `enquiry_notes`

Stores internal admin notes.

Suggested fields:

* `id`
* `enquiry_id`
* `author_id`
* `note`
* `created_at`

## 9.4 `services`

Stores service information.

Suggested fields:

* `id`
* `name`
* `slug`
* `short_description`
* `full_description`
* `icon`
* `cover_media`
* `display_order`
* `is_published`
* `seo_title`
* `seo_description`

## 9.5 `portfolio_projects`

Suggested fields:

* `id`
* `title`
* `slug`
* `client_name`
* `industry`
* `service_id`
* `summary`
* `challenge`
* `solution`
* `deliverables`
* `results`
* `cover_asset_id`
* `website_url`
* `is_featured`
* `is_published`
* `completed_at`
* `created_at`
* `updated_at`

## 9.6 `portfolio_assets`

Suggested fields:

* `id`
* `project_id`
* `cloudinary_public_id`
* `asset_type`
* `alt_text`
* `caption`
* `display_order`
* `created_at`

## 9.7 `feedback`

Suggested fields:

* `id`
* `client_name`
* `business_name`
* `email`
* `phone`
* `service_id`
* `rating`
* `feedback_text`
* `consent_to_publish`
* `approval_status`
* `is_featured`
* `created_at`

## 9.8 `team_members`

Suggested fields:

* `id`
* `full_name`
* `designation`
* `biography`
* `expertise`
* `photo_asset_id`
* `linkedin_url`
* `display_order`
* `is_active`

## 9.9 `site_content`

Suggested fields:

* `id`
* `content_key`
* `page`
* `section`
* `heading`
* `content`
* `media_reference`
* `updated_by`
* `updated_at`

## 9.10 `site_settings`

Suggested fields:

* `id`
* `company_name`
* `logo_url`
* `address`
* `phone`
* `alternative_phone`
* `email`
* `business_hours`
* `map_url`
* `instagram_url`
* `facebook_url`
* `linkedin_url`
* `x_url`

## 9.11 `audit_logs`

Suggested fields:

* `id`
* `admin_id`
* `action`
* `entity_type`
* `entity_id`
* `metadata`
* `created_at`

---

# 10. Authentication and Admin Access

## 10.1 Supabase Auth

Supabase Auth should be used for the admin dashboard.

Supabase Auth uses JWT-based authentication and integrates with PostgreSQL Row Level Security.

## Authentication Method

The initial version should support:

* Email and password
* Password reset
* Secure server-managed sessions
* Account activation and deactivation

## Admin Roles

### Super Admin

Can:

* Manage administrators
* Manage enquiries
* Manage feedback
* Manage portfolio
* Manage team content
* Update website content
* Update SEO metadata
* Update company settings

### Content Admin

Can:

* Manage portfolio
* Manage testimonials
* Manage team content
* Update website content

### Lead Manager

Can:

* View enquiries
* Add notes
* Update enquiry statuses
* Export lead information

## Security Rule

The Supabase service-role key must never be exposed in browser code.

It may only be used in protected server-side code when absolutely necessary.

---

# 11. Media Management

Exacta’s website will contain photographs, design work and professional videos. A dedicated media-delivery solution is therefore recommended.

## 11.1 Cloudinary

Use Cloudinary for public-facing:

* Portfolio images
* Team photographs
* Director’s photograph
* Project videos
* Video showreels
* Service banners
* Testimonial logos
* Hero media
* Responsive thumbnails

Cloudinary supports dynamic image resizing, cropping, format conversion, quality optimisation and CDN delivery.

Its Next.js integration can automatically apply responsive dimensions, automatic format selection and automatic quality optimisation.

## 11.2 Video Delivery

For longer or high-resolution videos, use adaptive bitrate streaming.

Cloudinary can generate HLS or MPEG-DASH streaming assets from an original video and adjust playback quality based on the device, bandwidth and available processing capacity.

## 11.3 Supabase Storage

Supabase Storage should be used for:

* Private documents
* Internal admin files
* Export files
* Non-public attachments
* Temporary upload records

Supabase Storage access can also be controlled using Row Level Security policies.

## 11.4 Upload Flow

Recommended public media upload process:

1. Admin selects an image or video.
2. The server generates a signed Cloudinary upload request.
3. The file uploads directly to Cloudinary.
4. Cloudinary returns the public ID and media metadata.
5. Metadata is stored in Supabase.
6. Public pages generate optimised media URLs from the stored public ID.

This prevents large media files from passing through the application server.

---

# 12. Forms and Data Validation

## 12.1 Next.js Server Actions

Use Server Actions for:

* Enquiry submission
* Feedback submission
* Admin content changes
* Enquiry-status updates
* Testimonial approval
* Team-member changes

Next.js Server Actions execute on the server and can handle form submissions and data mutations.

## 12.2 React Hook Form

Use React Hook Form for:

* Multi-field enquiry forms
* Admin edit forms
* Portfolio forms
* Team-member forms
* Media metadata forms

React Hook Form aligns its validation approach with standard HTML form behaviour.

## 12.3 Zod

Use Zod for server-side and client-side validation.

Zod allows TypeScript-based schemas to validate untrusted form and API data.

## Required Validation

The system must validate:

* Names
* Phone numbers
* Email addresses
* URLs
* Ratings
* Service IDs
* Status values
* Media file types
* File sizes
* Admin roles
* Required consent
* Text length limits

Client-side validation should improve usability, but server-side validation must remain the final authority.

---

# 13. Enquiry Notifications

## 13.1 Resend

Use Resend for:

* New-enquiry notifications
* Enquiry confirmation emails
* Feedback submission confirmation
* Admin invitations
* Password-related transactional notifications, where applicable
* Contact-form alerts

Resend provides an official integration path for sending email from Next.js applications.

## 13.2 React Email

Use React Email for branded email templates.

React Email allows email templates to be created as React and TypeScript components and rendered to email-ready HTML.

## Required Email Templates

* New enquiry received
* Enquiry confirmation for customer
* New feedback received
* Feedback approved, if notification is required
* Admin invitation
* Password-reset branding
* Internal lead assignment

The Exacta logo and brand colours should be included in all appropriate transactional emails.

---

# 14. Spam and Bot Protection

## 14.1 Cloudflare Turnstile

Use Cloudflare Turnstile on:

* Enquiry form
* Feedback form
* Admin login after repeated failures
* Any future public upload form

Turnstile protects forms by generating a browser token that must be verified by the website server.

Server-side Turnstile validation is mandatory because the client-side widget alone does not provide complete protection.

## Additional Protection

* IP-based rate limiting
* Email submission limits
* Duplicate submission detection
* Honeypot fields
* Server-side validation
* Request-size limits
* Suspicious-content filtering
* Login-attempt throttling

---

# 15. SEO Technology

## 15.1 Next.js Metadata API

Use the Next.js Metadata API for:

* Page titles
* Meta descriptions
* Canonical links
* Open Graph metadata
* X card metadata
* Robots directives
* Favicons
* Apple touch icons
* Social preview images

Next.js supports static metadata, dynamically generated metadata, favicons and dynamically generated Open Graph images.

## 15.2 SEO Rendering Strategy

Use:

* Static generation for company pages
* Static generation for service pages
* Static generation with revalidation for portfolio pages
* Server rendering only when content must be request-specific
* Clean semantic HTML
* Crawlable internal links

## 15.3 Technical SEO Features

The project must generate:

* `sitemap.xml`
* `robots.txt`
* Canonical URLs
* Structured-data scripts
* Breadcrumbs
* Custom 404 page
* Redirect rules
* Open Graph images
* Image alt text
* Descriptive URLs
* Service-specific metadata

## 15.4 Schema Markup

Implement JSON-LD for:

* Organization
* LocalBusiness
* ProfessionalService
* Service
* Person
* BreadcrumbList
* WebSite
* FAQPage
* Article
* Review, only where permitted and based on genuine reviews

## 15.5 Analytics

Use:

* Google Analytics 4
* Google Search Console
* Google Ads conversion tags, when required
* Meta Pixel, when required

Marketing scripts should load only where required and should not block important website content.

---

# 16. Deployment Platform

## 16.1 Netlify

Deploy the application on Netlify.

Netlify provides first-class support for Next.js through its OpenNext adapter and supports application deployments, deploy previews, serverless rendering, middleware, and image optimisation.

## Recommended Environments

### Development

Used on local developer machines.

### Preview

Created automatically for development branches and pull requests.

### Production

Connected to the official Exacta Web Solution domain.

## Environment Variables

Separate environment values must be used for:

* Development
* Preview
* Production

Examples:

```text
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
RESEND_API_KEY
TURNSTILE_SITE_KEY
TURNSTILE_SECRET_KEY
SENTRY_DSN
```

Secret values must never be committed to GitHub.

---

# 17. Source Control and Development Workflow

## 17.1 GitHub

Use GitHub for:

* Source-code storage
* Version history
* Branch management
* Pull requests
* Issue tracking
* Deployment integration
* Code reviews

## Recommended Branches

* `main` — production
* `develop` — integration
* `feature/*` — individual features
* `fix/*` — bug fixes
* `content/*` — major content changes

## Pull Request Requirements

Before merging:

* TypeScript must compile.
* Linting must pass.
* Production build must succeed.
* Critical tests must pass.
* Preview deployment must be reviewed.
* No secret credentials may appear in the code.

---

# 18. Error Monitoring

## 18.1 Sentry

Use Sentry for:

* Frontend errors
* Server errors
* Route Handler errors
* Server Action errors
* Performance traces
* Release tracking
* Source-map-based debugging

Sentry provides an official Next.js integration for errors, logs, traces and session replay.

## Monitoring Rules

Sensitive enquiry data must not be unnecessarily included in:

* Error messages
* Logs
* Session replays
* Performance traces

Production monitoring should exclude or mask:

* Phone numbers
* Email addresses
* Form messages
* Authentication tokens
* Password fields

---

# 19. Testing Stack

## 19.1 Playwright

Use Playwright for critical end-to-end testing.

Playwright supports Chromium, Firefox, WebKit and mobile-device emulation.

## Required Test Flows

* Homepage loads
* Main navigation works
* Service pages open
* Portfolio filters work
* Enquiry form submits
* Invalid enquiry is rejected
* Feedback form submits
* Invalid rating is rejected
* Admin login works
* Unauthenticated users cannot access admin pages
* Admin can update an enquiry status
* Admin can approve feedback
* Admin can create a portfolio item
* Mobile navigation works
* Logo links to homepage
* Contact links work

## Testing Browsers

At minimum:

* Chromium
* Firefox
* WebKit
* Mobile Chrome emulation
* Mobile Safari emulation

Playwright tests should run during continuous integration before important production releases.

---

# 20. Performance Strategy

## 20.1 Public-Site Performance Rules

* Use Server Components by default.
* Avoid making entire pages Client Components.
* Dynamically import heavy animations.
* Load GSAP only on pages that use it.
* Lazy-load below-the-fold media.
* Use responsive image sizes.
* Use modern image formats.
* Use adaptive video delivery.
* Avoid uncompressed autoplay videos.
* Use poster images for video.
* Disable heavy background videos on low-power mobile devices.
* Minimise third-party scripts.
* Preload only essential fonts and hero media.
* Self-host website fonts where licensing permits.

## 20.2 Animation Performance

Prefer animating:

* `transform`
* `opacity`

Avoid repeatedly animating layout-heavy properties such as:

* `width`
* `height`
* `top`
* `left`
* large box shadows
* expensive filters

## 20.3 Lighthouse Testing

Use Lighthouse during development and before launch.

Lighthouse performance scores are calculated from user-experience metrics rather than being based only on a checklist of opportunities.

## Performance Targets

### Public Pages

* Lighthouse Performance: 90 or higher on important pages
* Lighthouse Accessibility: 90 or higher
* Lighthouse Best Practices: 90 or higher
* Lighthouse SEO: 95 or higher

These are project targets, not guaranteed results on every device or network.

---

# 21. Accessibility Standards

The stack must support:

* Semantic HTML
* Keyboard navigation
* Visible focus indicators
* Proper labels
* Screen-reader-friendly form errors
* Accessible dialog boxes
* Sufficient contrast
* Reduced-motion settings
* Alt text
* Captions for important video
* Accessible navigation menus

The public design must not sacrifice usability for animation.

---

# 22. Recommended Project Structure

```text
exacta-website/
├── app/
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── about/
│   │   ├── services/
│   │   ├── process/
│   │   ├── work/
│   │   ├── case-studies/
│   │   ├── team/
│   │   ├── directors-desk/
│   │   ├── feedback/
│   │   └── contact/
│   ├── admin/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── enquiries/
│   │   ├── feedback/
│   │   ├── portfolio/
│   │   ├── team/
│   │   ├── content/
│   │   └── settings/
│   ├── api/
│   ├── sitemap.ts
│   ├── robots.ts
│   ├── layout.tsx
│   └── not-found.tsx
├── components/
│   ├── public/
│   ├── admin/
│   ├── forms/
│   ├── animation/
│   └── ui/
├── features/
│   ├── enquiries/
│   ├── feedback/
│   ├── portfolio/
│   ├── services/
│   ├── team/
│   └── authentication/
├── lib/
│   ├── supabase/
│   ├── cloudinary/
│   ├── email/
│   ├── validation/
│   ├── seo/
│   ├── security/
│   └── analytics/
├── emails/
├── public/
├── styles/
├── tests/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── middleware.ts
├── next.config.ts
├── tsconfig.json
├── package.json
└── pnpm-lock.yaml
```

---

# 23. Content Management Architecture

The website should use a lightweight custom content-management system within the Exacta admin dashboard.

## Content Editable Through Admin

* Hero heading
* Hero tagline
* About content
* Service descriptions
* Work-process content
* Team-member profiles
* Director’s message
* Portfolio projects
* Testimonials
* Contact information
* Social-media links
* Selected SEO titles
* Selected meta descriptions

## Why a Custom CMS Is Recommended

A custom Supabase-based CMS avoids introducing another external content platform.

It provides:

* One admin login
* One database
* Custom workflows
* Exact fields required by Exacta
* Direct portfolio integration
* Direct enquiry integration
* Easier role management

Large layout changes and animation changes should remain code-controlled rather than editable through the CMS.

---

# 24. Security Architecture

## Required Security Controls

* Supabase RLS on exposed tables
* Server-side form validation
* Turnstile validation
* Rate limiting
* Secure cookies
* Protected admin routes
* Role validation
* File-type restrictions
* File-size limits
* Signed Cloudinary uploads
* Sanitised rich text
* Parameterised database operations
* Restricted service-role usage
* Environment-variable protection
* Audit logging
* Database backups
* Dependency updates
* Security-header configuration

Supabase recommends enabling RLS and explicit access policies on tables exposed through its Data API.

## Recommended Security Headers

* Content Security Policy
* Strict Transport Security
* X-Content-Type-Options
* Referrer Policy
* Permissions Policy
* Frame-ancestor restrictions

---

# 25. Technologies Intentionally Avoided

## 25.1 Separate Express Backend

Not recommended for the initial version because Next.js Server Actions, Route Handlers and Supabase already cover the project’s backend requirements.

A separate Express service would add:

* Another deployment
* Another security layer
* More API code
* More configuration
* More maintenance

## 25.2 Vite-Only Single Page Application

Not recommended as the primary architecture because the website requires strong SEO, service landing pages, server metadata, structured content and an integrated backend.

Vite may be fast for frontend development, but Next.js provides more of the required production architecture in one system.

## 25.3 WordPress

Not recommended for this specific build because:

* The design requires highly customised interactions.
* The animation system will be code-driven.
* A custom lead dashboard is required.
* Portfolio media requires controlled optimisation.
* Excessive plugin dependency should be avoided.

## 25.4 Multiple Animation Libraries

Do not combine several libraries without a clear need.

The approved animation stack should remain:

* CSS
* GSAP
* ScrollTrigger

## 25.5 Direct Video Hosting on the Deployment Platform

Large public portfolio videos should not be stored directly in the application repository or served as unoptimised static files.

Cloudinary should manage public video delivery.

---

# 26. Version Management Policy

At project setup:

* Use stable releases only.
* Use Node.js LTS.
* Avoid alpha, beta and canary releases.
* Commit the pnpm lockfile.
* Pin major versions.
* Review minor and patch updates regularly.
* Test dependency updates in preview before production.
* Avoid automatic unrestricted production upgrades.

## Recommended Starting Baseline

```text
Node.js: 24 LTS
Next.js: 16.2 or latest stable 16.x
React: Version supported by the selected Next.js release
TypeScript: Latest stable compatible release
Tailwind CSS: Latest stable 4.x
Supabase JS: Latest stable compatible release
GSAP: Latest stable 3.x
Zod: Latest stable 4.x
Playwright: Latest stable compatible release
```

---

# 27. Development Phases

## Phase 1: Foundation

* Create GitHub repository
* Configure Next.js
* Configure TypeScript
* Configure Tailwind
* Create design tokens
* Configure Supabase
* Set up environments
* Configure Netlify deploy previews
* Create database migrations

## Phase 2: Public Website

* Navigation
* Hero section
* Services
* Work process
* Portfolio
* Team
* Director’s Desk
* Feedback section
* Contact section
* Footer

## Phase 3: Animation

* Hero reveal
* Scroll interactions
* Service transitions
* Portfolio interactions
* Team animations
* Page transitions
* Mobile animation fallbacks
* Reduced-motion implementation

## Phase 4: Forms and Database

* Enquiry form
* Feedback form
* Zod validation
* Turnstile
* Database insertion
* Email notifications
* Success and error states

## Phase 5: Admin Dashboard

* Authentication
* Enquiry management
* Feedback approval
* Portfolio management
* Team management
* Content management
* Settings
* Audit logs

## Phase 6: SEO and Performance

* Page metadata
* Sitemap
* Robots
* Structured data
* Canonical links
* Social preview images
* Image optimisation
* Video optimisation
* Analytics
* Search Console

## Phase 7: Testing and Deployment

* Browser testing
* Mobile testing
* Form testing
* Security testing
* Admin permission testing
* Performance testing
* Production deployment
* Domain configuration
* Final handover

---

# 28. Final Technology Decision

The final recommended architecture is:

## Public Website and Admin Dashboard

**Next.js 16 + React + TypeScript**

## Styling

**Tailwind CSS + CSS variables + selected shadcn/ui components**

## Animation

**GSAP + ScrollTrigger + CSS transitions**

## Database and Authentication

**Supabase PostgreSQL + Supabase Auth + Row Level Security**

## Public Image and Video Delivery

**Cloudinary**

## Forms

**Next.js Server Actions + React Hook Form + Zod**

## Email

**Resend + React Email**

## Bot Protection

**Cloudflare Turnstile**

## Deployment

**Netlify**

## Monitoring and Testing

**Sentry + Playwright + Lighthouse**

---

# 29. Final Technical Direction

This stack provides Exacta Web Solution with:

* Strong server-rendered SEO
* Fast page delivery
* Smooth premium animations
* Responsive design
* Professional media delivery
* Secure enquiry storage
* Custom administration
* Reliable email notifications
* Controlled content management
* Scalable portfolio management
* Reduced backend complexity
* Fast deployment
* Easy future expansion

The stack is modern without being unnecessarily experimental.

It avoids creating separate systems where one integrated architecture is sufficient. It also keeps the public website highly optimised while allowing interactive sections and advanced animations to be added only where they provide genuine visual value.

The final animation implementation, component architecture and media strategy should be refined after the Dribbble design reference is reviewed.
