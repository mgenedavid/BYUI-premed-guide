import { CONFIG } from '../config.js';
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
  if (!p) return '';
  return `
    <div class="panel detail-section">
      <div class="detail-tabs" role="tablist" aria-label="Course details">
        <button type="button" class="detail-tab" role="tab" id="tab-overview" aria-controls="pane-overview" aria-selected="true" data-pane="overview">Overview</button>
        <button type="button" class="detail-tab" role="tab" id="tab-outline" aria-controls="pane-outline" aria-selected="false" data-pane="outline">Units &amp; Outline</button>
        <button type="button" class="detail-tab" role="tab" id="tab-grading" aria-controls="pane-grading" aria-selected="false" data-pane="grading">Exams &amp; Grading</button>
        <button type="button" class="detail-tab" role="tab" id="tab-resources" aria-controls="pane-resources" aria-selected="false" data-pane="resources">Study Resources</button>
        <button type="button" class="detail-tab" role="tab" id="tab-planning" aria-controls="pane-planning" aria-selected="false" data-pane="planning">Planning Advice</button>
      </div>

      <div id="pane-overview" role="tabpanel" aria-labelledby="tab-overview">
        <p>${esc(p.overview)}</p>
        ${renderPrepSection(c)}
      </div>
      <div hidden id="pane-outline" role="tabpanel" aria-labelledby="tab-outline">
        <p style="margin-bottom: 14px; font-size: var(--text-sm); color: var(--muted);">
          Five units, each followed by an exam.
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
  const prep = getRecommendedPrep(c.id);
  return `<p><strong>Prerequisites</strong> · ${esc(c.officialPrereqs)}</p>
    ${prep ? `<p><strong>Optional preparation</strong> · ${esc(prep.summary)}</p>` : ''}`;
}

function renderStudentExperienceSection(c, reviews) {
  const stats = summarizeCourseReviews(reviews);
  if (!stats.count) return `
    <section class="panel detail-section" id="student-experience">
      <h2>Student ratings</h2>
      <p>No approved reviews in this browser yet. Taken ${esc(c.id)}? Share how you studied and what the exams were like.</p>
      <a href="rate.html?id=${encodeURIComponent(c.id)}">Write the first review →</a>
    </section>`;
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

          <h2 style="margin-top: 4px;">Student ratings</h2>
        </div>
        <span class="badge badge-neutral tabular">
          ${stats.count ? `${stats.count} approved review${stats.count === 1 ? '' : 's'}` : '0 reviews'}
        </span>
      </div>
      <p style="font-size: var(--text-sm);">
        Student reports${CONFIG.backendMode === 'local-prototype' ? ' from this browser' : ''}.      </p>

      ${stats.lowSample ? `
        <div class="callout amber" style="margin-top: 14px;">
          ${icon('alert')}
          <div><strong>Small sample.</strong> Your experience may vary.</div>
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

      <div class="breakdown-grid">
        ${stats.exam !== null ? bar('Exam difficulty', stats.exam) : ''}
        ${stats.resources !== null ? bar('Resource availability', stats.resources) : ''}
      </div>
    </div>
  `;
}

function renderAdvice(reviews) {
  if (!reviews.length) return '';
  return `
    <section class="panel detail-section">
      <h2>Student advice</h2>
      ${reviews.map(r => `
                  <article class="review-item">
                    <div class="review-head">
                      <div class="review-tags">
                        <span class="badge ${r.recommend ? 'badge-green' : 'badge-neutral'}">${r.recommend ? 'Recommends' : 'Does not recommend'}</span>
                        <span class="badge badge-neutral tabular">Difficulty ${esc(r.difficulty)}/5</span>
                        ${r.workload != null ? `<span class="badge badge-neutral tabular">${esc(r.workload)} hrs/wk</span>` : ''}
                      </div>
                    </div>
                    <div class="review-advice">${esc(r.advice)}</div>
                    ${Array.isArray(r.concurrentCourses) && r.concurrentCourses.length
                      ? `<div class="review-concurrent">Taken alongside: <strong>${r.concurrentCourses.map(esc).join(', ')}</strong></div>`
                      : ''}
                  </article>
                `
              )
              .join('')}
    </section>
  `;
}

function renderHistoricalSection(c) {
  const hist = getHistoricalCourseProfile(c.id);
  if (!hist?.summary) return '';
  return `<section class="panel detail-section"><h2>Historical outcomes</h2><p>${esc(hist.summary)}</p></section>`;
}

function renderPage(c, reviews) {
  const subject = SUBJECTS[c.subject];
  const mcatClass = getMcatClass(c.mcat);
  const formatLabel = c.format === 'lab' ? 'Lab' : c.format === 'combined' ? 'Lecture + Lab' : 'Lecture';
  const related = getRelatedCourses(c, 4);

  const plans = PlanService.getAll();
  const activePlanId = PlanService.getActiveId();
  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0];

  host.innerHTML = `
    <div class="course-hero">
      <div>
        <div class="course-hero-code">
          <span class="course-code">${esc(c.id)}</span>
          <span class="mcat-badge ${mcatClass}">MCAT · ${esc(c.mcat)}</span>
        </div>
        <h1>${esc(c.title)}</h1>
        <div class="course-meta-row">
          <span>${esc(subject?.name || c.subject)}</span>
          <span>·</span>
          <span>${esc(formatLabel)}</span>
          <span>·</span>
          <span>${esc(activePlan.name)}</span>
        </div>
        <div class="course-hero-actions">
          <div class="hero-add-group">
            <select id="add-term-select" aria-label="Choose semester" style="padding: 10px 12px; border: 1px solid #c3d0de; border-radius: var(--r-md); background: var(--surface); font-size: var(--text-sm); font-weight: 600;">
              ${activePlan.terms.map((t) => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-soft" id="quick-add-btn">
              ${icon('plus')} Add to planner
            </button>
          </div>
          <a class="btn btn-primary" href="rate.html?id=${encodeURIComponent(c.id)}">Rate course</a>
        </div>
      </div>
      <div class="hero-credit-box tabular">
        <strong>${c.credits}</strong>
        <span>Credit${c.credits === 1 ? '' : 's'}</span>
      </div>
    </div>

    <div class="detail-layout">
      <div class="detail-stack">
        ${reviews.length ? renderStudentExperienceSection(c, reviews) : ''}
        ${renderProfileTabs(c)}
        ${!c.profile ? `<section class="panel detail-section">${renderPrepSection(c)}</section>` : ''}
        ${reviews.length ? renderAdvice(reviews) : renderStudentExperienceSection(c, reviews)}
        ${renderHistoricalSection(c)}
      </div>

      <aside class="detail-sidebar">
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
  tabs.forEach((tab, index) => {
    tab.tabIndex = index ? -1 : 0;
    tab.addEventListener('keydown', e => {
      const keys = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:tabs.length-1};
      if (!Object.hasOwn(keys,e.key)) return;
      e.preventDefault();
      const next = tabs[(keys[e.key]+tabs.length)%tabs.length];
      next.click();
      next.focus();
    });
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.tabIndex = selected ? 0 : -1;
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
