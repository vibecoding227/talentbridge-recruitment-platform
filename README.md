# TalentBridge

TalentBridge is a full-stack recruitment marketplace connecting candidates and employers across Europe. It demonstrates production-oriented authentication, relational PostgreSQL design, Row Level Security, private CV storage, applications, an employer pipeline, persisted messaging, notifications, analytics and deterministic match guidance.

The application is built as a portfolio demonstration with fictional companies and jobs. It does not process payments or make automated hiring decisions.

## Product areas

- Public job search with URL-backed filters, sorting and numbered pagination
- Public company directory and editorial product pages
- Candidate onboarding, consolidated profiles, private CVs, saved jobs and applications
- Mandatory application review with versioned profile snapshot and privacy acknowledgement
- Employer-owned company and job lifecycle management
- Applicant stages, immutable status history and private employer notes
- Application-scoped messaging with persisted-first delivery, polling and Realtime enhancement
- Durable notifications with trusted resource links and unread counts
- Company-isolated hiring analytics
- Candidate-only deterministic Application Match Analysis using 45/20/20/15 weights
- Server-authenticated candidate, employer and read-only administrator demos

## Stack

Next.js App Router, TypeScript, React, Tailwind CSS, shadcn-style primitives, Supabase Auth/PostgreSQL/RLS/Storage/Realtime, React Hook Form, Zod, Vitest, React Testing Library, Playwright, ESLint, Prettier, pnpm, GitHub Actions and Vercel.

## Local setup

Requirements: Node.js 22+, pnpm 11+, and a dedicated Supabase project.

1. Install dependencies with `pnpm install --frozen-lockfile`.
2. Copy `.env.example` to `.env.local`.
3. Fill the public Supabase URL and publishable key. Keep the secret key server-only.
4. Link the Supabase CLI to the dedicated TalentBridge project.
5. Apply the ordered migrations in `supabase/migrations` and run `supabase/seed.sql`.
6. Generate current database types after the remote schema is applied.
7. Start the application with `pnpm dev`.

Never reuse another portfolio project’s database. Never commit `.env.local`, database passwords, demo passwords, private Storage paths or secret/service-role keys.

## Environment variables

| Name                                   | Exposure     | Purpose                                 |
| -------------------------------------- | ------------ | --------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Browser-safe | Canonical local or production URL       |
| `NEXT_PUBLIC_SUPABASE_URL`             | Browser-safe | Dedicated Supabase project URL          |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe | Supabase publishable key used with RLS  |
| `SUPABASE_SECRET_KEY`                  | Server only  | Demo provisioning through the admin API |
| `DEMO_CANDIDATE_EMAIL`                 | Server only  | Candidate demo identity                 |
| `DEMO_CANDIDATE_PASSWORD`              | Server only  | Candidate demo credential               |
| `DEMO_EMPLOYER_EMAIL`                  | Server only  | Employer demo identity                  |
| `DEMO_EMPLOYER_PASSWORD`               | Server only  | Employer demo credential                |
| `DEMO_ADMIN_EMAIL`                     | Server only  | Read-only admin demo identity           |
| `DEMO_ADMIN_PASSWORD`                  | Server only  | Read-only admin demo credential         |

Choose unique, high-entropy demo passwords. Do not paste them into issues, pull requests, source files or chat.

## Demo provisioning

After migrations and seed data are applied, run:

```bash
pnpm demo:provision
```

The script reads `.env.local`, creates or updates verified demo users through the server-only Supabase admin client, and calls the service-role-only `provision_demo_accounts` function. The public `/demo` page receives only a requested role; credentials stay in the Server Action environment.

Demo users can reset data they own. The authenticated Server Action verifies the demo profile, removes candidate Storage objects first, then uses the server-only Supabase secret to call a service-role-only reset function. The database validates the target is a demo account, and employer resets preserve applications and saved jobs belonging to non-demo users.

## Validation

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm test:e2e
pnpm build
```

The RLS integration suite uses the dedicated Supabase project when
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and
`SUPABASE_SECRET_KEY` are present. It skips locally until those server-side test
credentials are configured.

Set `E2E_DEMO=1` only in an environment where the server-side demo accounts have been provisioned. Without it, Playwright runs public, responsive, authentication-boundary and safe-route coverage while skipping authenticated demo journeys.

See [Security](docs/SECURITY.md) and [Deployment](docs/DEPLOYMENT.md) for operational details.
