# TalentBridge security model

## Authentication and authorization

- Supabase manages email/password sessions through secure cookies using `@supabase/ssr`.
- Candidate and employer role selection is copied into `profiles.account_role` during account creation and protected by an immutable-role trigger.
- Editable user metadata is never an authorization source.
- Administrator status exists only in `private.admin_users`; registration cannot select it.
- Proxy checks improve navigation, but every protected read and Server Action performs its own role or administrator check.
- Safe redirects accept only internal absolute paths and reject protocol-relative, external and malformed destinations.

## Row Level Security

Every exposed table has RLS enabled. Policies are deny-by-default and use ownership, verified company ownership, application relationships or conversation participation. `authenticated` alone is never treated as sufficient authorization.

Important boundaries:

- candidates manage only their profile rows, documents, saved jobs and applications;
- employers modify only companies and jobs for which they have an owner membership;
- employers read candidate information only through a valid application relationship;
- employer notes are never candidate-readable;
- only conversation participants can read or insert messages;
- sender identity comes from the authenticated profile, never client input;
- notifications are visible and mutable only by their recipient;
- match scores are computed on the candidate server route and are not stored or exposed to employers;
- administrator policies are select-only and do not add moderation mutations.

Privileged database functions revoke default `PUBLIC` execution, grant only the required role and perform explicit `auth.uid()` checks. Their search paths are fixed. Application submission, history, conversation creation and notifications share a database transaction. Stage changes validate a fixed transition graph and append immutable history.

## Storage

`candidate-cvs` is private. Uploads use server-generated owner paths, a 5 MB maximum, allow-listed PDF/DOCX MIME types and signature checks. Downloads stream through authorized route handlers with `private, no-store` and `nosniff`; signed or storage paths are not rendered. Employers lose CV access after withdrawal.

`company-assets` is public because logos appear on public company pages, but write and delete policies require company ownership. Logo uploads accept only PNG, JPEG or WebP up to 2 MB and validate their signatures.

## Secrets and demo data

Only the Supabase URL and publishable key use `NEXT_PUBLIC_`. Secret keys, database credentials and demo passwords are server-only Vercel variables. Demo credentials never render in HTML or client bundles. Provisioning and database reset are service-role-only. The reset Server Action reauthenticates the caller, requires its profile to be marked as a demo account, removes private Storage objects first and passes only that user ID; the database independently rejects non-demo targets.

## Verification checklist

- Run RLS integration tests with anonymous, two candidates, two employers and an administrator.
- Confirm cross-candidate, cross-company, non-participant and withdrawn-CV access is denied.
- Run Supabase security/performance advisors after every migration set.
- Confirm no `SECURITY DEFINER` function is executable by `PUBLIC` or `anon`.
- Search the repository and built output for secret patterns before release.
- Review Vercel environment-variable exposure and deployment logs.
- Keep Supabase JWT expiry and authentication email configuration appropriate for the deployment.
