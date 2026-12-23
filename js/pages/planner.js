import { initLayout, esc, icon, toast } from '../components/layout.js';
import { COURSES, SUBJECTS, LECTURE_LAB_PAIRS, getCourse } from '../data/courses.js';
import { getCourseCombinationInsight } from '../data/analytics-schema.js';
import { PlanService, ReviewService, summarizeCourseReviews } from '../services/store.js';

initLayout('planner');

let plans = PlanService.getAll();
let activePlanId = PlanService.getActiveId();
let activeCategory = 'BIO';
let searchQuery = '';
let reviewsByCourse = {};
let editingCustomRef = null; // { termId, uid } | null

// DOM references
const planSelect = document.getElementById('plan-select');
const termsHost = document.getElementById('terms-host');
const insightsHost = document.getElementById('insights-host');
const libSearch = document.getElementById('lib-search');
const libClear = document.getElementById('lib-clear');
const libCats = document.getElementById('lib-cats');
const libCount = document.getElementById('lib-count');
const libGrid = document.getElementById('lib-grid');
const targetTermSelect = document.getElementById('target-term');
const saveStatus = document.getElementById('save-status');
const deletePlanBtn = document.getElementById('btn-delete-plan');

// Dialogs
const otherDialog = document.getElementById('other-dialog');
const otherForm = document.getElementById('other-form');
const otherTitle = document.getElementById('other-dialog-title');
const otherName = document.getElementById('other-name');
const otherCredits = document.getElementById('other-credits');
const otherLoad = document.getElementById('other-load');
const otherTerm = document.getElementById('other-term');
const compareDialog = document.getElementById('compare-dialog');
const compareBody = document.getElementById('compare-body');
const renamePlanDialog = document.getElementById('rename-plan-dialog');
const renamePlanInput = document.getElementById('rename-plan-input');
const importFileInput = document.getElementById('import-file');

function getActivePlan() {
  let plan = plans.find((p) => p.id === activePlanId);
  if (!plan) {
    plan = plans[0];
    activePlanId = plan.id;
    PlanService.setActiveId(activePlanId);
  }
  return plan;
}

function saveActivePlan(message = null) {
  const plan = getActivePlan();
  const saved = PlanService.save(plan);
  plans = PlanService.getAll();
  const idx = plans.findIndex((p) => p.id === saved.id);
  if (idx >= 0) plans[idx] = saved;
  const now = new Date();
  saveStatus.innerHTML = `${icon('check')} Saved ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  renderAll();
  if (message) toast(message, { variant: 'success' });
}

function resolveItem(item) {
  if (item.type === 'other') {
    return {
      isOther: true,
      label: item.name,
      sublabel: 'Custom course',
      credits: Number(item.credits) || 0,
      workload: Number(item.workload ?? 3),
      workloadSource: 'Custom estimate',
      isScience: false,
      isLab: false,
    };
  }
  const c = getCourse(item.id);
  if (!c) {
    return {
      isOther: true,
      label: item.id,
      sublabel: 'Unavailable course',
      credits: 0,
      workload: 0,
      workloadSource: '—',
      isScience: false,
      isLab: false,
    };
  }
  const revStats = summarizeCourseReviews(reviewsByCourse[c.id] || []);
  const hasReviewedHours = revStats.workload !== null;
  return {
    isOther: false,
    id: c.id,
    label: c.id,
    sublabel: c.title,
    credits: c.credits,
    workload: hasReviewedHours ? Number(revStats.workload.toFixed(1)) : c.illustrativeWorkload,
    workloadSource: hasReviewedHours ? `Avg of ${revStats.count} review${revStats.count === 1 ? '' : 's'}` : 'Illustrative est.',
    isScience: c.isScience,
    isLab: c.format === 'lab',
  };
}

function computePlanSummary(plan) {
  let totalCredits = 0;
  let totalHours = 0;
  let peakHours = 0;
  let peakCredits = 0;
  let scienceCount = 0;
  let courseCount = 0;

  for (const term of plan.terms) {
    let tc = 0;
    let th = 0;
    for (const item of term.items) {
      const d = resolveItem(item);
      tc += d.credits;
      th += d.workload;
      if (d.isScience) scienceCount++;
      courseCount++;
    }
    totalCredits += tc;
    totalHours += th;
    peakCredits = Math.max(peakCredits, tc);
    peakHours = Math.max(peakHours, th);
  }
  return { terms: plan.terms.length, courseCount, scienceCount, totalCredits, totalHours, peakCredits, peakHours };
}

function getAllPlannedCourseIds(plan) {
  const counts = {};
  for (const term of plan.terms) {
    for (const item of term.items) {
      if (item.type === 'course') {
        counts[item.id] = (counts[item.id] || 0) + 1;
      }
    }
  }
  return counts;
}

function renderPlanSelector() {
  planSelect.innerHTML = plans
    .map((p) => `<option value="${esc(p.id)}"${p.id === activePlanId ? ' selected' : ''}>${esc(p.name)}</option>`)
    .join('');
  deletePlanBtn.disabled = plans.length <= 1;
}

function renderTargetTermSelects() {
  const plan = getActivePlan();
  const prevTarget = targetTermSelect.value;
  const optionsHtml = plan.terms.map((t) => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('');
  targetTermSelect.innerHTML = optionsHtml;
  otherTerm.innerHTML = optionsHtml;
  if (plan.terms.some((t) => t.id === prevTarget)) targetTermSelect.value = prevTarget;
  else if (plan.terms.length) targetTermSelect.value = plan.terms[plan.terms.length - 1].id;
}

function renderTerms() {
  const plan = getActivePlan();
  const globalCounts = getAllPlannedCourseIds(plan);

  termsHost.innerHTML = plan.terms
    .map((term, tIdx) => {
      const resolved = term.items.map((item) => ({ item, d: resolveItem(item) }));
      const credits = resolved.reduce((s, r) => s + r.d.credits, 0);
      const hours = Number(resolved.reduce((s, r) => s + r.d.workload, 0).toFixed(1));
      const sciCount = resolved.filter((r) => r.d.isScience && !r.d.isLab).length;
      const labCount = resolved.filter((r) => r.d.isLab).length;
      const budget = Number(localStorage.getItem(budgetKey)) || 0;
      const loadPct = budget ? Math.min(100, Math.round(hours / budget * 100)) : 0;
      const loadClass = hours > budget ? 'heavy' : '';
      const loadLabel = !budget ? '' : hours === budget ? ' · At your limit'
        : ` · ${Number(Math.abs(budget - hours).toFixed(1))}h ${hours > budget ? 'over budget' : 'left'}`;

      // Helpful non-official planning hints
      const alerts = [];
      const termCourseIds = term.items.filter((i) => i.type === 'course').map((i) => i.id);
      const dupes = termCourseIds.filter((id) => globalCounts[id] > 1);
      if (dupes.length) {
        alerts.push({
          type: 'warn',
          text: `Duplicate in plan: ${[...new Set(dupes)].join(', ')} appears more than once (remove if not retaking).`,
        });
      }
      // Lab pairing hint
      for (const cid of termCourseIds) {
        const pair = LECTURE_LAB_PAIRS[cid];
        if (pair && !cid.endsWith('L') && !termCourseIds.includes(pair)) {
          alerts.push({
            type: 'info',
            text: `Check whether your major requires ${pair} alongside ${cid}.`,
          });
          break;
        }
      }
      // Future historical combination hook
      const comboInsight = getCourseCombinationInsight(termCourseIds);
      if (comboInsight) {
        alerts.push({ type: 'info', text: comboInsight.confounderNote });
      }

      return `
        <section class="semester-card" data-term-id="${esc(term.id)}">
          <div class="semester-head">
            <div class="semester-title-wrap">
              <input
                type="text"
                class="semester-title-input"
                value="${esc(term.label)}"
                data-rename-term="${esc(term.id)}"
                aria-label="Semester name"
                maxlength="40"
              >
            </div>
            <div class="semester-head-right">
              <span class="badge badge-blue tabular">${credits} CR</span>
              ${plan.terms.length > 1 ? `
                <button type="button" class="semester-remove-btn" data-remove-term="${esc(term.id)}" aria-label="Remove ${esc(term.label)}" title="Remove semester">
                  ${icon('trash')}
                </button>
              ` : ''}
            </div>
          </div>

          <div class="semester-stats">
            <div class="semester-stats-row tabular">
              <span><strong>~${hours} hrs/wk</strong> outside class${loadLabel}</span>
              <span>${sciCount} science lecture${sciCount === 1 ? '' : 's'}${labCount ? ` · ${labCount} lab${labCount === 1 ? '' : 's'}` : ''}</span>
            </div>
            <div class="load-bar" ${budget ? '' : 'hidden'} aria-hidden="true">
              <i class="${loadClass}" style="width: ${loadPct}%"></i>
            </div>
          </div>

          ${alerts.length ? `
            <div class="semester-alerts">
              ${alerts.map((a) => `<div class="term-alert ${a.type === 'info' ? 'info' : ''}">${esc(a.text)}</div>`).join('')}
            </div>
          ` : ''}

          <div class="dropzone" data-drop-term="${esc(term.id)}">
            ${resolved.length ? resolved.map(({ item, d }) => `
              <div
                class="planned-item ${d.isOther ? 'is-other' : d.isLab ? 'is-lab' : ''}"
                draggable="true"
                data-drag-item="${esc(item.uid)}"
                data-from-term="${esc(term.id)}"
              >
                <span class="planned-drag" aria-hidden="true">${icon('grip')}</span>
                <div class="planned-info">
                  <div class="planned-top">
                    <span class="planned-code">
                      ${d.isOther
                        ? esc(d.label)
                        : `<a href="course.html?id=${encodeURIComponent(d.id)}">${esc(d.label)}</a>`}
                    </span>
                    <span class="badge badge-neutral tabular" style="padding: 2px 7px; font-size: 0.68rem;">${d.credits} CR</span>
                  </div>
                  <span class="planned-title">${esc(d.sublabel)}</span>
                  <div class="planned-meta tabular">~${d.workload} hrs/wk · ${esc(d.workloadSource)}</div>
                </div>
                <div class="planned-actions">
                  ${plan.terms.length > 1 ? `
                    <select class="item-move-select" data-move-item="${esc(item.uid)}" data-from-term="${esc(term.id)}" aria-label="Move ${esc(d.label)} to another semester" style="font-size: 0.72rem; padding: 3px 5px; border: 1px solid var(--line); border-radius: 5px; background: #fff; max-width: 92px;">
                      <option value="">Move…</option>
                      ${plan.terms
                        .filter((_, idx) => idx !== tIdx)
                        .map((other) => `<option value="${esc(other.id)}">${esc(other.label)}</option>`)
                        .join('')}
                    </select>
                  ` : ''}
                  ${d.isOther ? `
                    <button type="button" class="item-icon-btn" data-edit-item="${esc(item.uid)}" data-term="${esc(term.id)}" aria-label="Edit ${esc(d.label)}" title="Edit custom course">
                      ${icon('edit')}
                    </button>
                  ` : ''}
                  <button type="button" class="item-icon-btn remove" data-remove-item="${esc(item.uid)}" data-term="${esc(term.id)}" aria-label="Remove ${esc(d.label)}" title="Remove">×</button>
                </div>
              </div>
            `).join('') : `
              <div class="dropzone-empty">Drag a course here or click <strong>+</strong> in the course library</div>
            `}
          </div>
        </section>
      `;
    })
    .join('');

  // Bind semester rename
  termsHost.querySelectorAll('[data-rename-term]').forEach((input) => {
    input.addEventListener('change', () => {
      const term = plan.terms.find((t) => t.id === input.dataset.renameTerm);
      const next = input.value.trim();
      if (term && next) {
        term.label = next;
        saveActivePlan();
      } else {
        renderTerms();
      }
    });
  });

  // Bind remove semester
  termsHost.querySelectorAll('[data-remove-term]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const term = plan.terms.find((t) => t.id === btn.dataset.removeTerm);
      if (!term || plan.terms.length <= 1) return;
      if (term.items.length && !confirm(`Remove "${term.label}" and its ${term.items.length} course(s)?`)) {
        return;
      }
      const backup = structuredClone(term);
      const idx = plan.terms.indexOf(term);
      plan.terms.splice(idx, 1);
      saveActivePlan();
      toast(`Removed ${backup.label}`, {
        actionLabel: 'Undo',
        onAction: () => {
          plan.terms.splice(idx, 0, backup);
          saveActivePlan('Semester restored');
        },
      });
    });
  });

  // Bind remove course item
  termsHost.querySelectorAll('[data-remove-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const term = plan.terms.find((t) => t.id === btn.dataset.term);
      if (!term) return;
      const idx = term.items.findIndex((i) => i.uid === btn.dataset.removeItem);
      if (idx < 0) return;
      const [removed] = term.items.splice(idx, 1);
      saveActivePlan();
      toast(`Removed ${removed.type === 'other' ? removed.name : removed.id}`, {
        actionLabel: 'Undo',
        onAction: () => {
          term.items.splice(idx, 0, removed);
          saveActivePlan('Course restored');
        },
      });
    });
  });

  // Bind edit custom course
  termsHost.querySelectorAll('[data-edit-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const term = plan.terms.find((t) => t.id === btn.dataset.term);
      const item = term?.items.find((i) => i.uid === btn.dataset.editItem);
      if (!item) return;
      editingCustomRef = { termId: term.id, uid: item.uid };
      otherTitle.textContent = 'Edit custom course';
      otherName.value = item.name;
      otherCredits.value = item.credits;
      otherLoad.value = String(item.workload);
      otherTerm.value = term.id;
      document.getElementById('other-submit-btn').textContent = 'Save changes';
      otherDialog.showModal();
    });
  });

  // Bind move course between semesters via dropdown (keyboard/mobile friendly)
  termsHost.querySelectorAll('[data-move-item]').forEach((sel) => {
    sel.addEventListener('change', () => {
      const toTermId = sel.value;
      if (!toTermId) return;
      moveItemBetweenTerms(sel.dataset.fromTerm, toTermId, sel.dataset.moveItem);
    });
  });

  // Bind drag start on planned items (drag between semesters!)
  termsHost.querySelectorAll('[data-drag-item]').forEach((el) => {
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData(
        'text/plain',
        JSON.stringify({ kind: 'move', fromTerm: el.dataset.fromTerm, uid: el.dataset.dragItem })
      );
      e.dataTransfer.effectAllowed = 'move';
    });
  });

  // Bind dropzones
  termsHost.querySelectorAll('[data-drop-term]').forEach((zone) => {
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('drag-over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const raw = e.dataTransfer.getData('text/plain');
      if (!raw) return;
      try {
        const payload = JSON.parse(raw);
        if (payload.kind === 'add') addCourseToTerm(payload.courseId, zone.dataset.dropTerm);
        else if (payload.kind === 'move') moveItemBetweenTerms(payload.fromTerm, zone.dataset.dropTerm, payload.uid);
      } catch {
        if (raw.startsWith('course:')) addCourseToTerm(raw.slice(7), zone.dataset.dropTerm);
      }
    });
  });
}

const studyBudget = document.getElementById('study-budget');
const budgetKey = 'byui.studyHours';
studyBudget.value = localStorage.getItem(budgetKey) || '';
studyBudget.addEventListener('input', () => {
  if (!studyBudget.validity.valid) return;
  localStorage.setItem(budgetKey, studyBudget.value);
  renderTerms();
});
studyBudget.addEventListener('change', () => {
  if (!studyBudget.validity.valid) studyBudget.value = localStorage.getItem(budgetKey) || '';
});
const menu = document.querySelector('.manage-plan');
document.addEventListener('click', e => {
  if (!menu.contains(e.target) || e.target.closest('button')) menu.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
targetTermSelect.addEventListener('change', renderLibrary);

function renderInsights() {
  const terms = getActivePlan().terms.filter(t => t.items.length).map(t => ({
    label: t.label, hours: t.items.reduce((n, item) => n + resolveItem(item).workload, 0)
  })).sort((a, b) => a.hours - b.hours);
  insightsHost.hidden = terms.length < 2;
  if (insightsHost.hidden) return;
  const first = terms[0], last = terms[terms.length - 1];
  insightsHost.innerHTML = '<h3>Study time across semesters</h3><p>' +
    (last.hours === first.hours ? 'Your planned semesters have the same estimated weekly study time.'
      : `${esc(last.label)} needs about ${Number((last.hours - first.hours).toFixed(1))} more study hours per week than ${esc(first.label)}.`) + '</p>';
}

function renderLibrary() {
  const q = searchQuery.trim().toLowerCase();
  libClear.hidden = !q;

  libCats.innerHTML = Object.values(SUBJECTS)
    .map(
      (s) => `
        <button type="button" data-cat="${esc(s.key)}" aria-pressed="${!q && activeCategory === s.key}">
          ${esc(s.short)}
        </button>
      `
    )
    .join('');

  libCats.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      libGrid.scrollTop = 0;
      searchQuery = '';
      libSearch.value = '';
      renderLibrary();
    });
  });

  const plan = getActivePlan();
  const target = plan.terms.find(t => t.id === targetTermSelect.value);

  const list = COURSES.filter((c) => {
    if (!q) return c.subject === activeCategory;
    return `${c.id} ${c.title} ${SUBJECTS[c.subject]?.name || ''}`.toLowerCase().replace(/\s/g, '').includes(q.replace(/\s/g, ''));
  });

  libCount.textContent = q
    ? `${list.length} match${list.length === 1 ? '' : 'es'} across all categories`
    : `${list.length} course${list.length === 1 ? '' : 's'} in ${SUBJECTS[activeCategory]?.name}`;

  libGrid.innerHTML = list.length
    ? list
        .map((c) => {
          const rev = summarizeCourseReviews(reviewsByCourse[c.id] || []);
          const hrs = rev.workload !== null ? Number(rev.workload.toFixed(1)) : c.illustrativeWorkload;
          const hrsLabel = rev.workload !== null ? `~${hrs}h avg.` : `~${hrs}h est.`;
          const alreadyAdded = target?.items.some(item => item.type === 'course' && item.id === c.id);
          return `
            <div class="lib-card ${alreadyAdded ? 'in-plan' : ''}" draggable="true" data-course-id="${esc(c.id)}">
              <div class="lib-card-top">
                <span class="course-code">${esc(c.id)}</span>
                <button type="button" class="lib-add-btn" data-add-id="${esc(c.id)}" aria-label="${alreadyAdded ? 'Already added' : 'Add to semester'} · ${esc(c.id)}" ${alreadyAdded ? 'disabled title="Already added">✓' : 'title="Add to selected semester">+'}</button>
              </div>
              <div class="lib-card-title">${esc(c.title)}</div>
              <div class="lib-card-meta tabular">
                <span>${c.credits} CR · ${hrsLabel}</span>
              </div>
            </div>
          `;
        })
        .join('')
    : `<p class="muted" style="grid-column: 1 / -1; padding: 14px 0;">No courses match "${esc(searchQuery)}".</p>`;

  libGrid.querySelectorAll('[draggable="true"]').forEach((card) => {
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData(
        'text/plain',
        JSON.stringify({ kind: 'add', courseId: card.dataset.courseId })
      );
      e.dataTransfer.effectAllowed = 'copy';
    });
  });

  libGrid.querySelectorAll('[data-add-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addCourseToTerm(btn.dataset.addId, targetTermSelect.value);
    });
  });
}

function renderAll() {
  renderPlanSelector();
  renderTargetTermSelects();
  renderTerms();
  renderInsights();
  renderLibrary();
}

function addCourseToTerm(courseId, termId) {
  const course = getCourse(courseId);
  const plan = getActivePlan();
  const term = plan.terms.find((t) => t.id === termId) || plan.terms[0];
  if (!course || !term) return;
  if (term.items.some((i) => i.type === 'course' && i.id === course.id)) {
    toast(`${course.id} is already in ${term.label}`, { variant: 'warn' });
    return;
  }
  term.items.push({ uid: PlanService.makeId('item'), type: 'course', id: course.id });
  saveActivePlan(`Added ${course.id} to ${term.label}`);
}

function moveItemBetweenTerms(fromTermId, toTermId, uid) {
  if (fromTermId === toTermId) return;
  const plan = getActivePlan();
  const from = plan.terms.find((t) => t.id === fromTermId);
  const to = plan.terms.find((t) => t.id === toTermId);
  if (!from || !to) return;
  const idx = from.items.findIndex((i) => i.uid === uid);
  if (idx < 0) return;
  const [item] = from.items.splice(idx, 1);
  if (item.type === 'course' && to.items.some((i) => i.type === 'course' && i.id === item.id)) {
    from.items.splice(idx, 0, item);
    toast(`${item.id} is already in ${to.label}`, { variant: 'warn' });
    return;
  }
  to.items.push(item);
  saveActivePlan(`Moved to ${to.label}`);
}

/* Wire Toolbar Controls */
planSelect.addEventListener('change', () => {
  activePlanId = planSelect.value;
  PlanService.setActiveId(activePlanId);
  renderAll();
});

document.getElementById('btn-add-semester').addEventListener('click', () => {
  const plan = getActivePlan();
  const newTerm = {
    id: PlanService.makeId('term'),
    label: `Semester ${plan.terms.length + 1}`,
    items: [],
  };
  plan.terms.push(newTerm);
  saveActivePlan(`Added ${newTerm.label}`);
  targetTermSelect.value = newTerm.id;
  renderLibrary();
});

document.getElementById('btn-add-other').addEventListener('click', () => {
  editingCustomRef = null;
  otherTitle.textContent = 'Add custom course';
  otherForm.reset();
  otherCredits.value = '2';
  otherLoad.value = '4';
  otherTerm.value = targetTermSelect.value;
  document.getElementById('other-submit-btn').textContent = 'Add to semester';
  otherDialog.showModal();
});

otherForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = otherName.value.trim();
  const credits = Number(otherCredits.value);
  const workload = Number(otherLoad.value);
  const targetId = otherTerm.value;
  if (!name || !otherCredits.reportValidity()) return;

  const plan = getActivePlan();
  if (editingCustomRef) {
    const oldTerm = plan.terms.find((t) => t.id === editingCustomRef.termId);
    const idx = oldTerm?.items.findIndex((i) => i.uid === editingCustomRef.uid) ?? -1;
    if (oldTerm && idx >= 0) {
      const updated = { ...oldTerm.items[idx], name, credits, workload };
      if (targetId === oldTerm.id) {
        oldTerm.items[idx] = updated;
      } else {
        oldTerm.items.splice(idx, 1);
        plan.terms.find((t) => t.id === targetId)?.items.push(updated);
      }
    }
    editingCustomRef = null;
    otherDialog.close();
    saveActivePlan(`Updated ${name}`);
  } else {
    const term = plan.terms.find((t) => t.id === targetId);
    term?.items.push({ uid: PlanService.makeId('item'), type: 'other', name, credits, workload });
    otherDialog.close();
    saveActivePlan(`Added ${name}`);
  }
});

document.getElementById('btn-duplicate-plan').addEventListener('click', () => {
  const current = getActivePlan();
  const copy = PlanService.duplicate(current.id, `${current.name} (Copy)`);
  if (copy) {
    plans = PlanService.getAll();
    activePlanId = copy.id;
    renderAll();
    toast(`Created "${copy.name}"`, { variant: 'success' });
  }
});

document.getElementById('btn-rename-plan').addEventListener('click', () => {
  renamePlanInput.value = getActivePlan().name;
  renamePlanDialog.showModal();
});

document.getElementById('rename-plan-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const next = renamePlanInput.value.trim();
  if (!next) return;
  getActivePlan().name = next;
  renamePlanDialog.close();
  saveActivePlan('Plan renamed');
});

deletePlanBtn.addEventListener('click', () => {
  const current = getActivePlan();
  if (plans.length <= 1) return;
  if (!confirm(`Delete "${current.name}"? This cannot be undone.`)) return;
  PlanService.remove(current.id);
  plans = PlanService.getAll();
  activePlanId = PlanService.getActiveId();
  renderAll();
  toast(`Deleted "${current.name}"`);
});

document.getElementById('btn-compare').addEventListener('click', () => {
  compareBody.innerHTML = plans
    .map((p) => {
      const s = computePlanSummary(p);
      return `
        <tr>
          <td><strong>${esc(p.name)}</strong>${p.id === activePlanId ? ' <span class="badge badge-blue">Active</span>' : ''}</td>
          <td class="tabular">${s.terms}</td>
          <td class="tabular">${s.totalCredits}</td>
          <td class="tabular">${s.scienceCount}</td>
          <td class="tabular">~${s.totalHours}h</td>
          <td class="tabular">~${s.peakHours}h</td>
        </tr>
      `;
    })
    .join('');
  compareDialog.showModal();
});

document.getElementById('btn-print').addEventListener('click', () => window.print());

document.getElementById('btn-export').addEventListener('click', () => {
  const plan = getActivePlan();
  const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${plan.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'semester-plan'}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Exported plan JSON', { variant: 'success' });
});

document.getElementById('btn-import').addEventListener('click', () => importFileInput.click());
importFileInput.addEventListener('change', async () => {
  const file = importFileInput.files?.[0];
  importFileInput.value = '';
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || !Array.isArray(parsed.terms)) throw new Error('Invalid format');
    const created = PlanService.create(parsed.name || 'Imported Plan', parsed.terms);
    plans = PlanService.getAll();
    activePlanId = created.id;
    renderAll();
    toast(`Imported "${created.name}"`, { variant: 'success' });
  } catch {
    toast('Could not import file — please select a valid exported plan JSON.', { variant: 'warn' });
  }
});

// Close buttons for dialogs
document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => btn.closest('dialog')?.close());
});

// Library search
libSearch.addEventListener('input', () => {
  searchQuery = libSearch.value;
  renderLibrary();
});

libClear.addEventListener('click', () => {
  searchQuery = '';
  libSearch.value = '';
  libSearch.focus();
  renderLibrary();
});

// Handle `?add=` deep link cleanly
const addParam = new URLSearchParams(window.location.search).get('add');
if (addParam && getCourse(addParam)) {
  const c = getCourse(addParam);
  activeCategory = c.subject;
  const plan = getActivePlan();
  addCourseToTerm(c.id, plan.terms[plan.terms.length - 1].id);
  history.replaceState(null, '', window.location.pathname);
}

renderAll();

// Hydrate with any approved student reviews (so real avg study hours replace defaults)
ReviewService.listApprovedAll()
  .then((all) => {
    reviewsByCourse = all.reduce((acc, r) => {
      (acc[r.course] ||= []).push(r);
      return acc;
    }, {});
    renderAll();
  })
  .catch(() => {});
