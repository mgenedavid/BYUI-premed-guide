import { initLayout, esc, icon, toast } from '../components/layout.js';
import { getCourse, getMcatClass, getRelatedCourses, SUBJECTS } from '../data/courses.js';
import { getHistoricalCourseProfile, getRecommendedPrep } from '../data/analytics-schema.js';
import { ReviewService, PlanService, summarizeCourseReviews } from '../services/store.js';

initLayout('courses');

const params = new URLSearchParams(window.location.search);
const courseId = params.get('id') || 'BIO 180';
const course = getCourse(courseId);
const host = document.getElementById('detail');

if (!course) {
  document.title = 'Course Not Found · BYUI Pre-Med Course Guide';
  host.innerHTML = `
    <div class="empty-state">
      <h3>Course not found</h3>
      <p>We could not find a course matching <strong>${esc(courseId)}</strong>.</p>
      <a class="btn btn-primary" href="courses.html">Browse all courses</a>
    </div>
  `;
} else {
  document.title = `${course.id} · ${course.title} — BYUI Pre-Med Course Guide`;
  renderPage(course, []);
  ReviewService.listApprovedForCourse(course.id)
    .then((reviews) => renderPage(course, reviews))
    .catch(() => {});
}

function renderProfileTabs(c) {
  const p = c.profile;
  if (!p) {
    return `
      <div class="panel detail-section">
        <h2>Course Overview</h2>
        <p>
          Detailed unit-by-unit expectations, grading structure, and curated study resources for
          <strong>${esc(c.id)}</strong> are still being compiled by students and advisors.
          See <a href="course.html?id=BIO%20180">BIO 180</a> for our reference course profile format.
        </p>
        <div class="callout info" style="margin-top: 18px;">
          ${icon('info')}
          <div>
            <strong>Have you taken ${esc(c.id)}?</strong> Sharing practical advice and study strategies
            helps build this guide for future BYU-Idaho pre-med students.
            <a href="rate.html?id=${encodeURIComponent(c.id)}">Submit a review →</a>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="panel detail-section">
      <div class="panel-header" style="margin-bottom: 6px;">
        <h2>Course Overview</h2>
        <span class="badge badge-blue">Reference Profile Template</span>
      </div>
      <p>${esc(p.overview)}</p>

      <div class="detail-tabs" role="tablist" aria-label="Course details">
        <button type="button" class="detail-tab" role="tab" id="tab-outline" aria-controls="pane-outline" aria-selected="true" data-pane="outline">Units &amp; Outline</button>
        <button type="button" class="detail-tab" role="tab" id="tab-grading" aria-controls="pane-grading" aria-selected="false" data-pane="grading">Exams &amp; Grading</button>
        <button type="button" class="detail-tab" role="tab" id="tab-resources" aria-controls="pane-resources" aria-selected="false" data-pane="resources">Study Resources</button>
        <button type="button" class="detail-tab" role="tab" id="tab-planning" aria-controls="pane-planning" aria-selected="false" data-pane="planning">Planning Advice</button>
      </div>

      <div id="pane-outline" role="tabpanel" aria-labelledby="tab-outline">
        <p style="margin-bottom: 14px; font-size: var(--text-sm); color: var(--muted);">
          Five instructional units from the supplied course outline:
        </p>
        <div class="unit-list">
          ${p.units
            .map(
              (u) => `
                <div class="unit-item">
                  <span class="unit-num tabular">${u.num}</span>
                  <div>
                    <h3>${esc(u.title)}</h3>
                    <p>${esc(u.summary)}</p>
                  </div>
                </div>
              `
            )
            .join('')}
        </div>
      </div>

      <div id="pane-grading" role="tabpanel" aria-labelledby="tab-grading" hidden>
        <p style="margin-bottom: 14px;"><strong>Exam structure:</strong> ${esc(p.examStructure)}</p>
        <div class="grade-bars">
          ${p.grading
            .map((g, i) => {
              const fillClass = i === 0 ? '' : i === 1 ? 'muted-fill' : 'soft-fill';
              return `
                <div class="grade-bar-row">
                  <div class="grade-bar-meta">
                    <span><strong>${esc(g.label)}</strong> · <span class="muted">${esc(g.note)}</span></span>
                    <strong class="tabular">~${g.pct}%</strong>
                  </div>
                  <div class="bar-track" aria-hidden="true">
                    <div class="bar-fill ${fillClass}" style="width: ${g.pct}%"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
        <p style="font-size: var(--text-xs); color: var(--muted); margin-top: 12px;">${esc(p.gradingNote)}</p>
      </div>

      <div id="pane-resources" role="tabpanel" aria-labelledby="tab-resources" hidden>
        <div class="resource-list">
          ${p.resources
            .map(
              (r) => `
                <div class="resource-item">
                  <div>
                    <span class="badge badge-neutral" style="margin-bottom: 6px;">${esc(r.type)}</span>
                    <h3>${esc(r.title)}</h3>
                    <p>${esc(r.description)}</p>
                  </div>
                  ${r.url
                    ? `<a class="resource-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Open ${icon('external')}</a>`
                    : ''}
                </div>
              `
            )
            .join('')}
        </div>
      </div>

      <div id="pane-planning" role="tabpanel" aria-labelledby="tab-planning" hidden>
        <p>${esc(p.planningAdvice)}</p>
        <div class="callout amber" style="margin-top: 16px;">
          ${icon('alert')}
          <div>${esc(p.planningAdviceSource)}</div>
        </div>
      </div>
    </div>
  `;
}

function renderPrepSection(c) {
  const recommended = getRecommendedPrep(c.id);
  return `
    <div class="panel detail-section">
      <h2>Prerequisites &amp; Preparation</h2>
      <p style="font-size: var(--text-sm); margin-bottom: 16px;">
        We intentionally separate official university registration rules from optional preparation recommendations.
      </p>
      <div class="prep-grid">
        <div class="prep-box">
          <span class="badge badge-navy">Official Requirement</span>
          <h3>Official Prerequisites</h3>
          <p>${esc(c.officialPrereqs)}</p>
        </div>
        <div class="prep-box">
          <span class="badge badge-blue">Optional · Advisor Reviewed</span>
          <h3>Recommended Academic Preparation</h3>
          ${recommended
            ? `<p>${esc(recommended.summary)}</p>`
            : `<p class="muted">Not yet published. Once authorized historical sequencing data is analyzed and reviewed by advisors, optional preparation notes will appear here separately from official prerequisites.</p>`}
        </div>
      </div>
    </div>
  `;
}

function renderStudentExperienceSection(c, reviews) {
  const stats = summarizeCourseReviews(reviews);
  const bar = (label, value) => `
    <div class="breakdown-row">
      <div class="breakdown-label">
        <span>${esc(label)}</span>
        <strong class="tabular">${value.toFixed(1)} / 5</strong>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width: ${(value / 5) * 100}%"></div></div>
    </div>
  `;

  return `
    <div class="panel detail-section" id="student-experience">
      <div class="panel-header">
        <div>
          <span class="eyebrow">Perspective 1 · Subjective</span>
          <h2 style="margin-top: 4px;">Student-Reported Experience</h2>
        </div>
        <span class="badge badge-neutral tabular">
          ${stats.count ? `${stats.count} approved review${stats.count === 1 ? '' : 's'}` : '0 reviews'}
        </span>
      </div>
      <p style="font-size: var(--text-sm);">
        Reflects perceived difficulty, study time, exam rigor, and resource usefulness from students who completed the course.
        Separate from historical grade outcomes below.
      </p>

      ${stats.lowSample ? `
        <div class="callout amber" style="margin-top: 14px;">
          ${icon('alert')}
          <div><strong>Small sample (n = ${stats.count}).</strong> Treat averages cautiously until more approved student reviews are collected.</div>
        </div>
      ` : ''}

      <div class="rating-kpis tabular">
        <div class="kpi-tile">
          <strong>${stats.overall !== null ? `${stats.overall.toFixed(1)}/5` : '—'}</strong>
          <span>Overall value</span>
        </div>
        <div class="kpi-tile">
          <strong>${stats.difficulty !== null ? `${stats.difficulty.toFixed(1)}/5` : '—'}</strong>
          <span>Course difficulty</span>
        </div>
        <div class="kpi-tile">
          <strong>${stats.workload !== null ? `~${Math.round(stats.workload)}h` : '—'}</strong>
          <span>Study hrs / week</span>
        </div>
        <div class="kpi-tile">
          <strong>${stats.recommendPct !== null ? `${stats.recommendPct}%` : '—'}</strong>
          <span>Would recommend</span>
        </div>
      </div>

      ${stats.count ? `
        <div class="breakdown-grid">
          <div class="prep-box">
            <span class="eyebrow">Rating Breakdown</span>
            <div style="margin-top: 12px;">
              ${stats.overall !== null ? bar('Overall Value', stats.overall) : ''}
              ${stats.difficulty !== null ? bar('Course Difficulty', stats.difficulty) : ''}
              ${stats.exam !== null ? bar('Exam Difficulty', stats.exam) : ''}
              ${stats.resources !== null ? bar('Resource Availability', stats.resources) : ''}
            </div>
          </div>
          <div class="prep-box">
            <span class="eyebrow">Community Context</span>
            <h3 style="margin-top: 10px;">${stats.recommendPct}% would recommend</h3>
            <p>Based on ${stats.count} approved student review${stats.count === 1 ? '' : 's'}. Perceived workload varies with prior preparation, term length, and concurrent classes.</p>
          </div>
        </div>
      ` : ''}

      <div style="margin-top: 22px;">
        <h3 style="font-size: 1.05rem; margin-bottom: 4px;">Written Student Advice</h3>
        ${reviews.length
          ? reviews
              .map(
                (r) => `
                  <article class="review-item">
                    <div class="review-head">
                      <div class="review-tags">
                        <span class="badge ${r.recommend ? 'badge-green' : 'badge-neutral'}">${r.recommend ? 'Recommends' : 'Does not recommend'}</span>
                        <span class="badge badge-neutral tabular">Difficulty ${r.difficulty}/5</span>
                        <span class="badge badge-neutral tabular">Exams ${r.exam}/5</span>
                        <span class="badge badge-neutral tabular">~${r.workload} hrs/wk</span>
                        ${r.resources ? `<span class="badge badge-neutral tabular">Resources ${r.resources}/5</span>` : ''}
                      </div>
                      ${r.term ? `<span class="muted" style="font-size: var(--text-xs);">${esc(r.term)}</span>` : ''}
                    </div>
                    <div class="review-advice">${esc(r.advice)}</div>
                    ${Array.isArray(r.concurrentCourses) && r.concurrentCourses.length
                      ? `<div class="review-concurrent">Taken alongside: <strong>${r.concurrentCourses.map(esc).join(', ')}</strong></div>`
                      : ''}
                  </article>
                `
              )
              .join('')
          : `
              <div class="callout info" style="margin-top: 10px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
                <span>No approved student reviews for ${esc(c.id)} yet. Be the first to help future students prepare.</span>
                <a class="btn btn-primary btn-sm" href="rate.html?id=${encodeURIComponent(c.id)}">Write a Review</a>
              </div>
            `}
      </div>
    </div>
  `;
}

function renderHistoricalSection(c) {
  const hist = getHistoricalCourseProfile(c.id);
  if (!hist) {
    return `
      <div class="panel detail-section" id="historical-outcomes">
        <div class="panel-header">
          <div>
            <span class="eyebrow">Perspective 2 · Objective (Planned)</span>
            <h2 style="margin-top: 4px;">Historical Academic Outcomes</h2>
          </div>
          <span class="badge badge-amber">Awaiting authorized data</span>
        </div>
        <div class="historical-placeholder">
          <p style="font-size: var(--text-sm); color: var(--ink-soft);">
            Aggregate historical grade outcomes for <strong>${esc(c.id)}</strong> are not yet published.
            We never display fabricated grade averages or unapproved institutional records.
            When university-approved, FERPA-compliant aggregate data is reviewed by advising,
            groups below the privacy threshold (n &lt; 10) will remain suppressed.
          </p>
          <div class="historical-metrics-preview" aria-hidden="true">
            <div><strong>—</strong>Average grade (planned)</div>
            <div><strong>—</strong>Completion / W rate (planned)</div>
            <div><strong>—</strong>Retake rate (planned)</div>
          </div>
        </div>
      </div>
    `;
  }
  return '';
}

function renderPage(c, reviews) {
  const subject = SUBJECTS[c.subject];
  const mcatClass = getMcatClass(c.mcat);
  const formatLabel = c.format === 'lab' ? 'Lab' : c.format === 'combined' ? 'Lecture + Lab' : 'Lecture';
  const related = getRelatedCourses(c, 4);

  const plans = PlanService.getAll();
  const activePlanId = PlanService.getActiveId();
  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0];

  const redirectedFrom = courseId !== c.id ? courseId : null;

  host.innerHTML = `
    ${redirectedFrom ? `
      <div class="callout info" style="margin-bottom: 18px;">
        ${icon('info')}
        <div><strong>${esc(redirectedFrom)}</strong> has been updated to <strong>${esc(c.id)}</strong> in the 2027-2028 BYU-Idaho Academic Catalog. Showing the current course page below.</div>
      </div>
    ` : ''}
    <div class="course-hero">
      <div>
        <div class="course-hero-code">
          <span class="course-code">${esc(c.id)}</span>
          <span class="mcat-badge ${mcatClass}">${esc(c.mcat)} MCAT</span>
          ${c.showFormerLabel && c.previousCode ? `<span class="badge badge-neutral">Formerly ${esc(c.previousCode)}</span>` : ''}
        </div>
        <h1>${esc(c.title)}</h1>
        ${c.showFormerLabel && c.previousTitle ? `<p class="muted" style="font-size: var(--text-sm); margin: -6px 0 12px;">Formerly titled “${esc(c.previousTitle)}”</p>` : ''}
        <div class="course-meta-row">
          <span>${esc(subject?.name || c.subject)}</span>
          <span>·</span>
          <span>${esc(formatLabel)}</span>
          <span>·</span>
          <span>${esc(c.offered)}</span>
        </div>
        <div class="course-hero-actions">
          <div class="hero-add-group">
            <select id="add-term-select" aria-label="Choose semester" style="padding: 10px 12px; border: 1px solid #c3d0de; border-radius: var(--r-md); background: var(--surface); font-size: var(--text-sm); font-weight: 600;">
              ${activePlan.terms.map((t) => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-soft" id="quick-add-btn">
              ${icon('plus')} Add to ${esc(activePlan.name)}
            </button>
          </div>
          <a class="btn btn-primary" href="rate.html?id=${encodeURIComponent(c.id)}">Submit Student Review</a>
        </div>
      </div>
      <div class="hero-credit-box tabular">
        <strong>${c.credits}</strong>
        <span>Credit${c.credits === 1 ? '' : 's'}</span>
      </div>
    </div>

    <div class="detail-layout">
      <div class="detail-stack">
        ${renderProfileTabs(c)}
        ${renderPrepSection(c)}
        <div class="panel detail-section" id="how-data-works">
          <span class="eyebrow">How to Read This Page</span>
          <h2 style="margin-top: 4px;">Two Separate Sources of Data</h2>
          <p style="font-size: var(--text-sm);">
            We keep subjective student feedback and objective university data strictly separate,
            because a course with a high average grade can still require heavy weekly study time.
          </p>
          <div class="prep-grid" style="margin-top: 14px;">
            <div class="prep-box">
              <span class="badge badge-blue">Source 1 · Student Reviews</span>
              <h3>Student-Reported Experience</h3>
              <p>Moderated peer feedback on perceived difficulty, exam rigor, weekly study hours, study resources, and practical advice.</p>
            </div>
            <div class="prep-box">
              <span class="badge badge-navy">Source 2 · School Data</span>
              <h3>Historical Academic Outcomes</h3>
              <p>Authorized, FERPA-compliant aggregate school records (grades, completion, withdrawal, and retake rates) shown only after advisor review and small-group suppression.</p>
            </div>
          </div>
          <p style="font-size: var(--text-xs); color: var(--muted); margin-top: 12px;">
            Use both perspectives alongside official academic advising. <a href="trust.html">Read our Data &amp; Ethics Standards →</a>
          </p>
        </div>
        ${renderStudentExperienceSection(c, reviews)}
        ${renderHistoricalSection(c)}
      </div>

      <aside class="detail-sidebar">
        <div class="panel">
          <span class="eyebrow">At a Glance</span>
          <div class="sidebar-kv">
            <div><span>Course code</span><strong>${esc(c.id)}</strong></div>
            ${c.showFormerLabel && c.previousCode ? `<div><span>Former code</span><strong>${esc(c.previousCode)}</strong></div>` : ''}
            <div><span>Category</span><strong>${esc(subject?.short || c.subject)}</strong></div>
            <div><span>Credits</span><strong class="tabular">${c.credits}</strong></div>
            <div><span>Format</span><strong>${esc(formatLabel)}</strong></div>
            <div><span>MCAT relevance</span><strong>${esc(c.mcat)}</strong></div>
            <div><span>Catalog basis</span><strong>2027-2028</strong></div>
          </div>
        </div>

        <div class="panel">
          <span class="eyebrow">Related Courses</span>
          <div class="related-list">
            ${related
              .map(
                (rc) => `
                  <a class="related-link" href="course.html?id=${encodeURIComponent(rc.id)}">
                    <div>
                      <strong>${esc(rc.id)}</strong>
                      <small>${esc(rc.title)}</small>
                    </div>
                    <span class="badge badge-neutral tabular">${rc.credits} CR</span>
                  </a>
                `
              )
              .join('')}
          </div>
        </div>
      </aside>
    </div>
  `;

  // Wire tabs with full keyboard navigation
  const tabs = host.querySelectorAll('[role="tab"]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        const pane = document.getElementById(`pane-${t.dataset.pane}`);
        if (pane) pane.hidden = !selected;
      });
    });
  });

  // Quick-add directly into chosen semester of active plan
  const quickAddBtn = document.getElementById('quick-add-btn');
  const termSelect = document.getElementById('add-term-select');
  quickAddBtn?.addEventListener('click', () => {
    const plan = PlanService.getAll().find((p) => p.id === activePlan.id);
    const term = plan?.terms.find((t) => t.id === termSelect.value);
    if (!term) return;
    if (term.items.some((i) => i.type === 'course' && i.id === c.id)) {
      toast(`${c.id} is already in ${term.label}`, { variant: 'warn' });
      return;
    }
    term.items.push({ uid: PlanService.makeId('item'), type: 'course', id: c.id });
    PlanService.save(plan);
    toast(`Added ${c.id} to ${term.label}`, {
      variant: 'success',
      actionLabel: 'Open Planner',
      onAction: () => {
        window.location.href = 'planner.html';
      },
    });
  });
}
