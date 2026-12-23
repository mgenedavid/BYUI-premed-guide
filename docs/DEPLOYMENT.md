# Local Testing & Deployment Guide

## 1. Run Locally (Zero Build Step)

Because this project uses native ES modules (`type="module"`), serve it over HTTP rather than opening HTML files via `file://`:

```bash
# Option A: Python 3
python3 -m http.server 8000

# Option B: Node.js
npx serve -l 8000 .
```

Then open `http://localhost:8000` in your browser.

---

## 2. Deploy to GitHub Pages (Static Prototype)

Only merge `feat/v5-platform-upgrade` into `main` **after** reviewing and approving the changes:

```bash
git checkout main
git merge feat/v5-platform-upgrade
git push origin main
```

GitHub Pages continues serving directly from `main / (root)` with no build action required.

To preview this branch separately before merging, either test locally or use a branch preview / Cloudflare Pages / Netlify preview URL.

---

## 3. Upgrade to Production Backend (Supabase)

1. **Create a Supabase project** at https://supabase.com (use a dedicated project under team ownership).
2. **Apply database schema:** Run `supabase/schema.sql` in the Supabase SQL Editor. This creates:
   - `public.moderators` and `public.is_moderator()`
   - `public.course_reviews` with RLS (public can only read `approved` and insert `pending`)
   - `public.course_rating_summaries` SQL view
   - `public.historical_course_outcomes` & `public.historical_course_combinations` with `sample_size >= 10` checks
3. **Add moderator accounts:** Invite approved team members/advisors via Supabase Auth, then insert their `auth.users.id` UUIDs into `public.moderators`.
4. **Add spam protection before public launch:** Put a Supabase Edge Function in front of review inserts that verifies Cloudflare Turnstile (or hCaptcha) and applies basic rate limiting.
5. **Add moderator sign-in UI** on `admin.html` using Supabase Auth email/password or magic link, passing the session `access_token` to `supabaseReviewAdapter` methods.
6. **Configure `js/config.js`:**
   - Set `backendMode: 'supabase'`
   - Add your project `url` and public `anonKey` (never the `service_role` key).
7. **Publish historical outcomes only after formal authorization:** Keep `historicalAnalyticsPublished: false` and `recommendedPrepPublished: false` until approved, de-identified aggregate data has passed advisor review.
