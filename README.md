# Exacta Web Solution Website

This repository contains the Exacta Web Solution company website project.

## Project Documents

The project requirements and execution rules live in `eve/`:

- `eve/prd.md`
- `eve/design_doc.md`
- `eve/tech_stack.md`
- `eve/ai_execution_rules.md`
- `eve/todo.md`

## Runtime

The target runtime from the technology stack is Node.js 24 LTS.

```bash
nvm use
```

## Setup

Use pnpm for dependency management.

```bash
npx pnpm@11.13.1 install
```

## Development

```bash
npx pnpm@11.13.1 dev
```

## Validation

```bash
npx pnpm@11.13.1 typecheck
npx pnpm@11.13.1 lint
npx pnpm@11.13.1 build
```

## Preview Deployment

Preview deployment targets Netlify through `netlify.toml`. The preview build uses pnpm and the project build script:

```bash
npx pnpm@11.13.1 build
```

Do not commit environment values. Configure Preview variables in the Netlify UI, then review the generated deploy preview URL before any production deployment. The detailed preview checklist lives in `eve/preview_deployment_checklist.md`.

## Environment Variables

Copy `.env.example` to `.env.local` and fill in values when the relevant phase begins. Do not commit secret values.

Environment variable shape validation lives in `lib/env.ts`. Public variables are limited to `NEXT_PUBLIC_*` values, while server-only secrets must be read only from server code.

## Public Enquiries

The Get in Touch form validates enquiries in the browser and opens a prefilled WhatsApp conversation. The customer reviews and sends the message in WhatsApp. The website does not save new enquiries through this form. Existing records remain available through the admin enquiry tools.

## Database

Supabase migration files live in `supabase/migrations/`, with safe placeholder seed data in `supabase/seed.sql`.

The database helpers live in `lib/supabase/`. Live migration application and generated Supabase types require Supabase project access, which will be handled in a later approved phase when credentials are available.

## Admin Authentication

Admin auth helpers live in `features/authentication/`. The current Next.js proxy protects `/admin/*` routes using a temporary session-cookie gate until live Supabase session validation is approved and credentials are available.

Server-side admin guards are defined in `features/authentication/server.ts`. Supabase service-role access is isolated in `lib/supabase/service-role.ts`, which imports `server-only` and must not be used from client components.

Security and audit helpers live in `lib/security/` and `lib/audit/`. They are foundations for later form, admin, and database action phases.
