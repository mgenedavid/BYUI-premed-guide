# BYUI Pre-Med Course Guide — V5.0 (Development Branch)

An independent, free, student-built academic planning platform helping BYU-Idaho pre-med students understand course expectations, learn from peers, and build balanced semesters alongside academic advising.

> **Release note:** V5.0 is deployed on `main`. The previous V4.1 production snapshot is preserved on branch `v4.1-backup` (alongside `v2-backup`).

## What’s Included
- **Editorial Academic Homepage** — Clean focus on two primary tools (**Course Guide** and **Semester Planner**) and five core academic categories.
- **Course Guide (`courses.html` & `course.html`)** — 53 courses (2027-2028 BYU-Idaho Academic Catalog, excluding `MATH 119` and `ENG`/`COMM`) with official prerequisites, two-source data explanation (student reviews vs. school data), live URL-synced filters (subject and MCAT level), and the full **BIO 180** reference profile (5 units, grading breakdown, study resources, planning advice).
- **Dual-Track Transparency** — Strictly separates **Official Prerequisites** from optional **Recommended Academic Preparation**, and **Student-Reported Experience** from future **Historical Academic Outcomes** (no fabricated data).
- **Upgraded Semester Planner (`planner.html`)** — Starts with one semester; add/rename/remove terms, drag courses from the wide multi-column library or between semesters, manage custom courses, save & compare **Plan A vs. Plan B**, import/export JSON, and print advisor-ready handouts.
- **Academic Pathways (`roadmap.html`)** — Five illustrative starting schedules, each loadable directly into the Semester Planner.
- **Student Reviews & Moderation Prototype (`rate.html`, unlinked `admin.html`)** — Captures ratings, weekly study hours, term, concurrent science courses, and practical advice behind a clean backend adapter (`js/services/store.js`).
- **Supabase-Ready Backend Blueprint** — `supabase/schema.sql` with Row-Level Security policies, moderator RBAC, and `n >= 10` k-anonymity guards.

## Run Locally
Serve over HTTP (required for ES modules):
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.

## Documentation
- [Architecture & Backend Recommendation](docs/ARCHITECTURE.md)
- [V4.1 → V5.0 Changelog](docs/CHANGELOG.md)
- [Deployment & Supabase Setup Guide](docs/DEPLOYMENT.md)

## Disclaimer
This is an independent student-built resource, **not** an official BYU-Idaho website. Always verify course numbers, credits, prerequisites, and graduation requirements with official university advising and the current catalog.
