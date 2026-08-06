# Deployment runbook

## 1. Supabase

Create a dedicated TalentBridge project in a European region. Do not reuse another application’s project.

1. Link the local `supabase` directory to the project.
2. Review and apply every ordered migration.
3. Load `supabase/seed.sql` for fictional public marketplace content.
4. Generate TypeScript database types from the linked project.
5. Run database security and performance advisors and resolve material findings.
6. Configure Site URL and redirect URLs for local development, Vercel previews and production.
7. Confirm email verification and password recovery templates point to `/auth/callback`.
8. Create high-entropy demo credentials in `.env.local` and run `pnpm demo:provision`.
9. Verify both Storage buckets and all policies through positive and negative tests.

The browser receives only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## 2. GitHub

Create the public repository `talentbridge-recruitment-platform`, preserving the six milestone commits. Push the current branch, open a pull request if desired, and merge to `main` only after CI succeeds.

GitHub Actions runs formatting, lint, strict TypeScript, Vitest, the production build and public Chromium Playwright flows. Do not store application secrets in repository variables unless a future isolated integration-test job explicitly requires them.

## 3. Vercel

Import the GitHub repository through Vercel’s GitHub integration. Use pnpm and the standard Next.js build; do not create a second deployment pipeline.

Add every variable from `.env.example` to the appropriate Vercel environments:

- public Supabase values and site URL: Preview and Production;
- Supabase secret key and demo credentials: encrypted server-side Preview and Production variables;
- use the production domain for `NEXT_PUBLIC_SITE_URL` in Production.

Deploy a preview, then add its callback URL to Supabase Auth redirects. Exercise public routes, candidate and employer demos, reset, password recovery, private CV authorization, messaging fallback and the read-only admin pages. Promote or merge `main` only after the preview is verified.

## 4. Production acceptance

- Vercel deployment state is `READY` and runtime logs show no repeated errors.
- Public jobs and companies load from PostgreSQL.
- Registration, verification, sign-in, sign-out and password reset work on the production domain.
- Candidate CVs have no public URL and unauthorized downloads fail.
- Application creation, history and notifications are atomic.
- Messaging updates after send and continues through polling when Realtime is unavailable.
- Admin pages have no mutation controls and raw mutation attempts fail RLS.
- All automated gates pass, the secret scan is clean and the Git worktree is clean.
