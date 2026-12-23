# Architecture & Long-Term Technical Recommendation

## 1. Current State (V5.0 Branch)

The site runs as a **zero-build-step, modular static web app** (semantic HTML5 + modular CSS custom properties + native ES modules), fully compatible with GitHub Pages.

```text
BYUI-premed-guide/
├── index.html, courses.html, course.html, planner.html,
│   roadmap.html, rate.html, about.html, trust.html, admin.html
├── css/
│   ├── tokens.css        Design system tokens (palette, type, radii, shadows)
│   ├── base.css          Shared shell, nav, footer, buttons, badges, modals, print
│   ├── home.css          Homepage (2 tools + 5 categories + 3-pillar mission)
│   ├── courses.css       Course browser filters & cards
│   ├── course.css        BIO 180 reference detail template & dual-track panels
│   ├── planner.css       Compact Semester Planner + wide library + print view
│   └── pages.css         Pathways, review form, About, Trust, Admin moderation
├── js/
│   ├── config.js         Single switch for backend mode & privacy thresholds
│   ├── data/
│   │   ├── courses.js           53-course catalog (2027-2028) + full BIO 180 profile
│   │   ├── pathways.js          5 illustrative pathway templates
│   │   └── analytics-schema.js  Strict schema & n>=10 suppression guards
│   ├── services/
│   │   ├── store.js             Unified façade (ReviewService, PlanService)
│   │   ├── local-adapter.js     Working localStorage + V3/V4 migration
│   │   └── supabase-adapter.js  Ready-to-wire Supabase REST scaffold
│   ├── components/
│   │   ├── layout.js            Header, footer, icons, escaping, toasts
│   │   └── course-card.js       Shared card renderer
│   └── pages/                   One focused controller per HTML page
├── supabase/
│   └── schema.sql        PostgreSQL DDL + RLS policies + aggregate views
├── assets/
│   └── favicon.svg
└── docs/
    ├── ARCHITECTURE.md
    ├── CHANGELOG.md
    └── DEPLOYMENT.md
```

**Why keep zero build step right now?**
- The 3-person team can deploy straight from GitHub Pages with zero toolchain friction.
- Every HTML/CSS/JS file is cleanly formatted and human-readable (replacing the minified 1–2 line files from V4.1).
- The adapter boundary in `js/services/store.js` isolates storage so moving to a real backend later requires changing **one config flag** plus adding an Edge Function for spam protection and moderator sign-in.

---

## 2. Recommended Production Backend: Supabase (PostgreSQL + Auth + RLS)

### Option Comparison

| Criterion | **Supabase (Recommended)** | Firebase (Firestore) | Custom Node/Python API |
| --- | --- | --- | --- |
| Relational data (courses ↔ reviews ↔ combinations) | Native PostgreSQL, SQL views, constraints | NoSQL; harder for aggregate stats | Full control, more ops work |
| Statistical team fit (R / Python / SQL) | Direct SQL exports & views | Less natural for stats analysis | Good, but extra maintenance |
| Public browsing without accounts | Native via RLS `status = 'approved'` | Possible via security rules | Easy |
| Moderator authentication & RBAC | Built-in Auth + `is_moderator()` RLS | Built-in Auth + Rules | Must build & maintain |
| Cost for student project | Generous free tier | Generous free tier | Hosting + DB fees |
| Lock-in / portability | Standard PostgreSQL (`pg_dump`) | Proprietary document model | Portable |

**Recommendation:** Use **Supabase** for centralized student reviews and approved aggregate analytics tables, paired with **Cloudflare Turnstile** (or hCaptcha) + rate limiting inside a **Supabase Edge Function** before public review inserts go live.

### Critical Security Rules
1. **Never** put `service_role` keys in browser JavaScript.
2. **Never** rely on hiding `admin.html` as security. All moderation actions must verify an authenticated moderator JWT on the server via Postgres RLS (`public.is_moderator()`).
3. **Never** upload raw student academic records to Supabase public projects or GitHub. Store raw FERPA-governed records strictly in a university-approved environment, run statistical analysis there, have advisors review findings, and upload **only approved, de-identified aggregate rows** with `sample_size >= 10`.
4. **Keep plans account-free by default:** Students don't need an account to browse or plan; JSON export/import lets them back up plans or bring them to advising meetings without storing student schedules on a server.

---

## 3. Historical Academic Data Integration Plan

The codebase cleanly separates three distinct concepts so they never blur together:

1. **Official Prerequisites vs. Recommended Academic Preparation** (`js/pages/course.js`)
   - Official prerequisites stay in their own clearly labeled box.
   - Data-informed preparation notes live in a separate box gated behind `CONFIG.features.recommendedPrepPublished`.
2. **Student-Reported Experience vs. Historical Academic Outcomes** (`js/pages/course.js`)
   - Perceived difficulty, weekly study hours, exam rigor, resources, concurrent science courses, and advice come exclusively from approved student reviews (with small-sample notices when `n < 5`).
   - Average grade, completion rate, withdrawal rate, and retake rate come exclusively from `getHistoricalCourseProfile()` (gated behind `CONFIG.features.historicalAnalyticsPublished` and `n >= 10` suppression).
3. **Course Combination Analysis** (`js/pages/planner.js`)
   - Hooked cleanly via `getCourseCombinationInsight(termCourseIds)` in `js/data/analytics-schema.js`.
   - Zero fabricated estimates or scare warnings. When approved data exists, display confidence intervals, sample sizes, and confounding notes (prior GPA, completed credits, term).

---

## 4. Known Prototype Limitations

- Reviews and plans are stored in browser `localStorage` until Supabase is connected.
- `admin.html` is a workflow prototype only; it is **not** authenticated in this static build.
- Only `BIO 180` currently has a full unit-by-unit profile (the other 39 courses use the clean scalable fallback).
- Hardcoded `illustrativeWorkload` defaults in `js/data/courses.js` are rough placeholders shown only until real approved student review averages exist — always labeled as illustrative estimates.
- Course catalog entries, prerequisites, and MCAT tags must be periodically verified against the official BYU-Idaho catalog.
