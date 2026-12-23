import { initLayout, esc, icon, toast } from '../components/layout.js';
import { PATHWAYS } from '../data/pathways.js';
import { getCourse } from '../data/courses.js';
import { PlanService } from '../services/store.js';

initLayout('roadmap');

const tabsHost = document.getElementById('pathway-tabs');
const viewHost = document.getElementById('pathway-view');
let activeId = PATHWAYS[0].id;

function renderTabs() {
  tabsHost.innerHTML = PATHWAYS.map(
    (p) => `
      <button type="button" class="pathway-tab" role="tab" aria-selected="${p.id === activeId}" data-id="${esc(p.id)}">
        ${esc(p.name)}
      </button>
    `
  ).join('');

  tabsHost.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeId = btn.dataset.id;
      renderTabs();
      renderView();
      tabsHost.querySelector('[aria-selected="true"]').focus();
    });
  });
}

function renderView() {
  const p = PATHWAYS.find((x) => x.id === activeId) || PATHWAYS[0];
  viewHost.innerHTML = `
    <div class="panel">
      <div class="pathway-header-card">
        <div style="max-width: 68ch;">
          <span class="badge badge-amber" style="margin-bottom: 10px;">Illustrative Example — Not Official</span>
          <h2>${esc(p.name)}</h2>
          <p class="muted" style="margin-bottom: 8px;">${esc(p.subtitle)}</p>
          <p style="font-size: var(--text-sm); color: var(--ink-soft);"><strong>Best for:</strong> ${esc(p.audience)}</p>
        </div>
        <button type="button" class="btn btn-primary" id="load-pathway-btn">
          ${icon('calendar')} Load into Semester Planner
        </button>
      </div>

      <div class="pathway-terms-grid">
        ${p.terms
          .map((t) => {
            const items = [
              ...t.courses.map((cid) => {
                const c = getCourse(cid);
                return { isCourse: true, id: cid, title: c?.title || cid, credits: c?.credits ?? 0 };
              }),
              ...t.others.map((o) => ({ isCourse: false, title: o.name, credits: o.credits })),
            ];
            const totalCr = items.reduce((s, i) => s + Number(i.credits), 0);
            return `
              <div class="pathway-term-card">
                <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
                  <h3>${esc(t.label)}</h3>
                  <span class="badge badge-blue tabular">${totalCr} CR</span>
                </div>
                <span class="pathway-focus">${esc(t.focus)}</span>
                <ul class="pathway-course-list">
                  ${items
                    .map((item) =>
                      item.isCourse
                        ? `<li><a href="course.html?id=${encodeURIComponent(item.id)}">${esc(item.id)}</a><span>${item.credits} CR</span></li>`
                        : `<li><span style="color: var(--ink); font-weight: 500; white-space: normal;">${esc(item.title)}</span><span>${item.credits} CR</span></li>`
                    )
                    .join('')}
                </ul>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="callout info" style="margin-top: 22px;">
        ${icon('info')}
        <div>${esc(p.note)} Always verify prerequisites, track availability, and graduation requirements with an academic advisor.</div>
      </div>
    </div>
  `;

  document.getElementById('load-pathway-btn').addEventListener('click', () => {
    document.getElementById('load-pathway-btn').disabled = true;
    const terms = p.terms.map((t) => ({
      label: t.label,
      items: [
        ...t.courses.map((id) => ({ type: 'course', id })),
        ...t.others.map((o) => ({ type: 'other', name: o.name, credits: o.credits, workload: o.workload })),
      ],
    }));
    const created = PlanService.create(`${p.name} (Draft)`, terms);
    toast(`Loaded "${created.name}" into your planner`, {
      variant: 'success',
      actionLabel: 'Open Planner',
      onAction: () => {
        window.location.href = 'planner.html';
      },
    });
    setTimeout(() => {
      window.location.href = 'planner.html';
    }, 650);
  });
}

renderTabs();
renderView();
