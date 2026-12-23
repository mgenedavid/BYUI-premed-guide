# Changelog — V4.1 → V5.0 (Development Branch)

All changes were made on branch `feat/v5-platform-upgrade`. The `main` branch and live production site were **not** modified.

## Audit Issues Fixed from V4.1
1. **Unreadable minified files:** Replaced 1–2 line minified HTML/CSS/JS with clean, modular, documented source files.
2. **Conflicting CSS overrides:** Eliminated duplicated rules in `styles.css` (`.tool-grid` 2→3→2 columns, `.semester-row` 3→1 columns).
3. **Broken mobile brand mark:** Fixed `.brand span:last-child { display: none }` that hid "BYUI Pre-Med" on phones.
4. **Stale data keys & orphaned features:** Migrated V4.1/V3 browser keys (`premedV3Reviews`, `premedV4SemesterPlan`, `premedV3AlternatePlan`) automatically into structured V5 storage without deleting legacy keys.
5. **Missing review field:** Added **concurrent science courses** selector and optional **term taken** to `rate.html` / `js/pages/rate.js`.
6. **Non-functional "Save Copy":** Previously wrote to `premedV3AlternatePlan` with no UI to view or load it. Replaced with full multi-plan switcher, rename, duplicate, delete, and side-by-side **Compare Plans** modal.
7. **Limited Semester Planner interactions:** Added inline semester rename, semester removal (with Undo toast), drag courses **between** semesters, keyboard/dropdown move, custom course editing, duplicate & lab-pair hints, JSON Export/Import, and clean advising print CSS.
8. **Hidden BIO 180 details:** Converted collapsed hidden toggles into clean accessible tabs with the 5-unit outline visible immediately on page load. Preserved all real workbook/video links.
9. **Implicit DOM globals & unescaped output:** Replaced bare globals (`code`, `title`, `form`, etc.) and inline `onclick` attributes with explicit DOM queries, `addEventListener`, and consistent HTML escaping (`esc()`).
10. **Replaced blocking `alert()` calls** with accessible toast notifications supporting Undo actions.
11. **Removed out-of-scope legacy V3 files on dev branch:** Deleted `dashboard.html` (which read stale `premedV3Plan` and showed "Good afternoon, David"), `resources.html` (MCAT/application tracker placeholders), and dead duplicate `admin.js`. These remain safely intact on `main` and `v2-backup`.

## New Capabilities
- `assets/favicon.svg` monogram icon and proper `<meta name="description">` across all pages.
- Active navigation highlight (`aria-current="page"`), skip link, keyboard focus rings, reduced-motion support.
- URL-synced filters, lecture/lab filter, clear-filters button, and reviewed-difficulty sort on `courses.html`.
- Dual-track course detail architecture:
  - **Official Prerequisites** vs. **Recommended Academic Preparation**
  - **Student-Reported Experience** vs. **Historical Academic Outcomes** (honest empty state, zero fabricated data)
- Five interactive Academic Pathways in `roadmap.html`, each loadable directly into the Semester Planner as a new draft plan.
- Anti-spam honeypot field, character counter, and inline feedback on `rate.html`.
- Full moderation queue prototype (`admin.html`, unlinked, `noindex, nofollow`) with status counts, status filter tabs, full rating metrics, concurrent courses display, and JSON export.
- Production-ready `supabase/schema.sql` with RLS policies and `sample_size >= 10` suppression checks, plus `js/services/supabase-adapter.js`.
- Refreshed `about.html` (3-person team, scope boundaries) and `trust.html` (FERPA commitments, 8-step analytical pipeline).
