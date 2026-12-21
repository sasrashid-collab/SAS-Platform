# Supabase Auth setup and current scope

## Required build variables

Set these variables in the hosting provider's build environment:

- `VITE_SUPABASE_URL`: the KurdKod Platform Supabase project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: the project's Supabase publishable key.
- `SUPABASE_URL`: the same project URL, configured as a server-only variable.
- `SUPABASE_PUBLISHABLE_KEY`: the same publishable key, configured as a server-only variable for API token validation.

The publishable key is intended for browser use. Never place a Supabase `service_role` key or `sb_secret_...` key in a `VITE_` variable, frontend source file, or browser storage.

The same names are documented in `.env.example`.

## Owner account

The live Supabase database currently has no Auth users or profile rows. The owner email allowlist contains one pre-approved address. The database signup trigger creates a profile and assigns the owner role only when the new Auth user's email matches that allowlist. All other signups receive the standard `user` role.

To establish the owner account:
1. Configure the two build variables above and rebuild the app on a compatible host.
2. Open the account dialog and create an account using the pre-approved owner email.
3. If email confirmation is enabled in Supabase Auth, confirm the message first.
4. Sign in. The app reads the verified profile role from `public.profiles`; typing an email address or editing browser storage cannot grant Owner access.

Do not share the account password or verification links in chat.

## What this change does not complete

- This adds the Supabase client and Auth hook and replaces the editable email-switch / fake Owner Mode UI.
- Product, ad, invoice, plan, and report data are still stored in browser localStorage, but the app now separates these records into a namespace for each verified account. Existing unscoped SAS data is migrated only into the pre-approved owner's namespace; ordinary accounts start with their own empty namespace. This is a transition safeguard, not a replacement for server-side Supabase storage.
- The GitHub sync endpoints now require a verified Supabase bearer session; the whole-workspace push route additionally checks the server-read profile role is `owner`. The server validates tokens through Supabase Auth and does not trust the browser email.
- GitHub sync endpoints still need stricter repository/path allowlists and rate limiting.
- Provider API keys and GitHub tokens are now kept only in the current browser session by the current UI; a server-side owner settings store is still required.
- The Express backend is not yet deployable as a static Cloudflare Pages site. Do not treat a successful frontend build as proof that all API routes are hosted.

This is an incremental authentication foundation, not a production-readiness certification.
