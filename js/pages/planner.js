import { initLayout, esc, icon, toast } from '../components/layout.js?v=5.3';
import { COURSES, SUBJECTS, LECTURE_LAB_PAIRS, getCourse } from '../data/courses.js';
import { PlanService, ReviewService, summarizeCourseReviews } from '../services/store.js';

initLayout('planner');

let plans = PlanService.getAll();
let activePlanId = PlanService.getActiveId();
let activeCategory = 'BIO';
let searchQuery = '';
let reviewsByCourse = {};
let editingCustomRef = null; // { termId, uid } | null
let editingMcatRef = null;   // { termId, uid } | null

// Toolbar icons & labels
document.getElementById('btn-rename-plan').innerHTML = `${icon('edit')}<span>Rename</span>`;
document.getElementById('btn-duplicate-plan').innerHTML = `${icon('copy')}<span>Save Copy</span>`;
document.getElementById('btn-delete-plan').innerHTML = `${icon('trash')}<span>Delete</span>`;
document.getElementById('btn-print').innerHTML = `${icon('print')}<span>Print / PDF</span>`;

// DOM references
const planSelect = document.getElementById('plan-select');
const termsHost = document.getElementById('terms-host');
const libSearch = document.getElementById('lib-search');
const libClear = document.getElementById('lib-clear');
const libCats = document.getElementById('lib-cats');
const libCount = document.getElementById('lib-count');
const libGrid = document.getElementById('lib-grid');
const targetTermSelect = document.getElementById('target-term');
const saveStatus = document.getElementById('save-status');
const deletePlanBtn = document.getElementById('btn-delete-plan');
const mcatExtraCard = document.getElementById('mcat-extra-card');
const mcatExtraMeta = document.getElementById('mcat-extra-meta');

// Dialogs
const otherDialog = document.getElementById('other-dialog');
const otherForm = document.getElementById('other-form');
const otherTitle = document.getElementById('other-dialog-title');
const otherName = document.getElementById('other-name');
const otherCredits = document.getElementById('other-credits');
const otherLoad = document.getElementById('other-load');
const otherTerm = document.getElementById('other-term');

const mcatDialog = document.getElementById('mcat-dialog');
const mcatForm = document.getElementById('mcat-form');
const mcatHoursInput = document.getElementById('mcat-hours');
const mcatTermSelect = document.getElementById('mcat-term');

const renamePlanDialog = document.getElementById('rename-plan-dialog');
const renamePlanInput = document.getElementById('rename-plan-input');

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
  if (item.type === 'mcat') {
    const customHours = item.workload !== null && item.workload !== undefined && item.workload !== ''
      ? Number(item.workload)
      : null;
    const hasHours = Number.isFinite(customHours) && customHours > 0;
    return {
      isMcat: true,
      isOther: false,
      label: 'MCAT Preparation',
      sublabel: 'Dedicated exam study block',
      credits: 0,
      workload: hasHours ? customHours : 0,
      hasPendingHours: !hasHours,
      workloadSource: hasHours ? 'Your estimate' : 'Hrs/wk pending data',
      isScience: false,
      isLab: false,
    };
  }
  if (item.type === 'other') {
    return {
      isMcat: false,
      isOther: true,
      label: item.name,
      sublabel: 'Custom course',
      credits: Number(item.credits) || 0,
      workload: Number(item.workload) || 3,
      hasPendingHours: false,
      workloadSource: 'Custom estimate',
      isScience: false,
      isLab: false,
    };
  }
  const c = getCourse(item.id);
  if (!c) {
    return {
      isMcat: false,
      isOther: true,
      label: item.id,
      sublabel: 'Unavailable course',
      credits: 0,
      workload: 0,
      hasPendingHours: false,
      workloadSource: '—',
      isScience: false,
      isLab: false,
    };
  }
  const revStats = summarizeCourseReviews(reviewsByCourse[c.id] || []);
  const hasReviewedHours = revStats.workload !== null;
  return {
    isMcat: false,
    isOther: false,
    id: c.id,
    label: c.id,
    sublabel: c.title,
    credits: c.credits,
    workload: hasReviewedHours ? Math.round(revStats.workload) : c.illustrativeWorkload,
    hasPendingHours: false,
    workloadSource: hasReviewedHours ? `Avg of ${revStats.count} review${revStats.count === 1 ? '' : 's'}` : 'Illustrative est.',
    isScience: c.isScience,
    isLab: c.format === 'lab',
  };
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

function isMcatInPlan(plan) {
  return plan.terms.some((t) => t.items.some((i) => i.type === 'mcat'));
}

function renderPlanSelector() {
  planSelect.innerHTML = plans
    .map((p) => `<option value="${esc(p.id)}"${p.id === activePlanId ? ' selected' : ''}>${esc(p.name)}</option>`)
    .join('');
  deletePlanBtn.disabled = plans.length <= 1;
  deletePlanBtn.title = plans.length <= 1 ? 'Keep at least one plan' : 'Delete this plan';
}

function renderTargetTermSelects() {
  const plan = getActivePlan();
  const prevTarget = targetTermSelect.value;
  const optionsHtml = plan.terms.map((t) => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('');
  targetTermSelect.innerHTML = optionsHtml;
  otherTerm.innerHTML = optionsHtml;
  mcatTermSelect.innerHTML = optionsHtml;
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
      const hours = resolved.reduce((s, r) => s + r.d.workload, 0);
      const hasPendingMcat = resolved.some((r) => r.d.isMcat && r.d.hasPendingHours);
      const hasMcat = resolved.some((r) => r.d.isMcat);
      const sciCount = resolved.filter((r) => r.d.isScience && !r.d.isLab).length;
      const labCount = resolved.filter((r) => r.d.isLab).length;
      const loadPct = Math.min(100, Math.round((hours / 28) * 100));
      const loadClass = hours >= 22 ? 'heavy' : hours >= 15 ? 'moderate' : '';
      const loadLabel =
        hours === 0 && !hasMcat
          ? 'No courses yet'
          : hours >= 22
            ? 'High est. load'
            : hours >= 15
              ? 'Moderate est. load'
              : 'Lighter est. load';
      const hoursSummary = hasPendingMcat
        ? (hours > 0 ? `<strong>~${hours} hrs/wk</strong> + MCAT prep` : '<strong>MCAT prep</strong> (hrs pending)')
        : `<strong>~${hours} hrs/wk</strong> outside class · ${loadLabel}`;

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
      if (hasMcat && credits >= 12) {
        alerts.push({
          type: 'info',
          text: 'Note: Studying for the MCAT alongside a full credit load can be demanding. Official historical load data is pending.',
        });
      }
      // Lab pairing hint
      for (const cid of termCourseIds) {
        const pair = LECTURE_LAB_PAIRS[cid];
        if (pair && !cid.endsWith('L') && !globalCounts[pair]) {
          alerts.push({
            type: 'info',
            text: `Tip: Consider whether ${pair} should be paired with ${cid} (verify with your major requirements).`,
          });
          break;
        }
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
              <span>${hoursSummary}</span>
              <span>${sciCount} science lecture${sciCount === 1 ? '' : 's'}${labCount ? ` · ${labCount} lab${labCount === 1 ? '' : 's'}` : ''}</span>
            </div>
            <div class="load-bar" aria-hidden="true">
              <i class="${loadClass}" style="width: ${loadPct}%"></i>
            </div>
          </div>

          ${alerts.length ? `
            <div class="semester-alerts">
              ${alerts.map((a) => `<div class="term-alert ${a.type === 'info' ? 'info' : ''}">${esc(a.text)}</div>`).join('')}
            </div>
          ` : ''}

          <div class="dropzone" data-drop-term="${esc(term.id)}">
            ${resolved.length ? resolved.map(({ item, d }) => {
              const itemClass = d.isMcat ? 'is-mcat' : d.isOther ? 'is-other' : d.isLab ? 'is-lab' : '';
              const metaLine = d.isMcat && d.hasPendingHours
                ? 'Hrs/wk pending data · click pencil to set your own estimate'
                : `~${d.workload} hrs/wk · ${esc(d.workloadSource)}`;
              return `
              <div
                class="planned-item ${itemClass}"
                draggable="true"
                data-drag-item="${esc(item.uid)}"
                data-from-term="${esc(term.id)}"
              >
                <span class="planned-drag" aria-hidden="true">${icon('grip')}</span>
                <div class="planned-info">
                  <div class="planned-top">
                    <span class="planned-code">
                      ${(d.isOther || d.isMcat)
                        ? esc(d.label)
                        : `<a href="course.html?id=${encodeURIComponent(d.id)}">${esc(d.label)}</a>`}
                    </span>
                    <span class="badge ${d.isMcat ? 'badge-amber' : 'badge-neutral'} tabular" style="padding: 2px 7px; font-size: 0.68rem;">${d.isMcat ? 'Study block' : `${d.credits} CR`}</span>
                  </div>
                  <span class="planned-title">${esc(d.sublabel)}</span>
                  <div class="planned-meta tabular">${esc(metaLine)}</div>
                </div>
                <div class="planned-actions">
                  ${plan.terms.length > 1 ? `
                    <select class="item-move-select" data-move-item="${esc(item.uid)}" data-from-term="${esc(term.id)}" aria-label="Move ${esc(d.label)} to another semester">
                      <option value="">Move…</option>
                      ${plan.terms
                        .filter((_, idx) => idx !== tIdx)
                        .map((other) => `<option value="${esc(other.id)}">${esc(other.label)}</option>`)
                        .join('')}
                    </select>
                  ` : ''}
                  ${d.isMcat ? `
                    <button type="button" class="item-icon-btn" data-edit-mcat="${esc(item.uid)}" data-term="${esc(term.id)}" aria-label="Edit MCAT study hours" title="Set planned weekly hours">
                      ${icon('edit')}
                    </button>
                  ` : ''}
                  ${d.isOther ? `
                    <button type="button" class="item-icon-btn" data-edit-item="${esc(item.uid)}" data-term="${esc(term.id)}" aria-label="Edit ${esc(d.label)}" title="Edit custom course">
                      ${icon('edit')}
                    </button>
                  ` : ''}
                  <button type="button" class="item-icon-btn remove" data-remove-item="${esc(item.uid)}" data-term="${esc(term.id)}" aria-label="Remove ${esc(d.label)}" title="Remove">×</button>
                </div>
              </div>
            `;
            }).join('') : `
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
      if (term.items.length && !confirm(`Remove "${term.label}" and its ${term.items.length} item(s)?`)) {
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
      const label = removed.type === 'mcat' ? 'MCAT Preparation' : removed.type === 'other' ? removed.name : removed.id;
      saveActivePlan();
      toast(`Removed ${label}`, {
        actionLabel: 'Undo',
        onAction: () => {
          term.items.splice(idx, 0, removed);
          saveActivePlan('Item restored');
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

  // Bind edit MCAT study hours
  termsHost.querySelectorAll('[data-edit-mcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const term = plan.terms.find((t) => t.id === btn.dataset.term);
      const item = term?.items.find((i) => i.uid === btn.dataset.editMcat);
      if (!item) return;
      editingMcatRef = { termId: term.id, uid: item.uid };
      mcatHoursInput.value = item.workload && Number(item.workload) > 0 ? String(item.workload) : '';
      mcatTermSelect.value = term.id;
      mcatDialog.showModal();
    });
  });

  // Bind move course between semesters via dropdown
  termsHost.querySelectorAll('[data-move-item]').forEach((sel) => {
    sel.addEventListener('change', () => {
      const toTermId = sel.value;
      if (!toTermId) return;
      moveItemBetweenTerms(sel.dataset.fromTerm, toTermId, sel.dataset.moveItem);
    });
  });

  // Bind drag start on planned items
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
        else if (payload.kind === 'add-mcat') addMcatToTerm(zone.dataset.dropTerm);
        else if (payload.kind === 'move') moveItemBetweenTerms(payload.fromTerm, zone.dataset.dropTerm, payload.uid);
      } catch {
        if (raw.startsWith('course:')) addCourseToTerm(raw.slice(7), zone.dataset.dropTerm);
      }
    });
  });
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
      searchQuery = '';
      libSearch.value = '';
      renderLibrary();
    });
  });

  const plan = getActivePlan();
  const plannedCounts = getAllPlannedCourseIds(plan);
  const mcatAdded = isMcatInPlan(plan);

  mcatExtraCard.classList.toggle('in-plan', mcatAdded);
  mcatExtraMeta.innerHTML = mcatAdded
    ? '<span>Hrs/wk pending data</span><span class="badge badge-amber" style="padding: 1px 6px; font-size: 0.65rem;">Added</span>'
    : '<span>Hrs/wk pending data</span>';

  const list = COURSES.filter((c) => {
    if (!q) return c.subject === activeCategory;
    return `${c.id} ${c.previousCode || ''} ${c.title} ${c.previousTitle || ''} ${SUBJECTS[c.subject]?.name || ''}`.toLowerCase().includes(q);
  });

  libCount.textContent = q
    ? `${list.length} match${list.length === 1 ? '' : 'es'}`
    : `${list.length} course${list.length === 1 ? '' : 's'}`;

  libGrid.innerHTML = list.length
    ? list
        .map((c) => {
          const rev = summarizeCourseReviews(reviewsByCourse[c.id] || []);
          const hrs = rev.workload !== null ? Math.round(rev.workload) : c.illustrativeWorkload;
          const hrsLabel = rev.workload !== null ? `~${hrs}h rev.` : `~${hrs}h est.`;
          const alreadyAdded = Boolean(plannedCounts[c.id]);
          return `
            <div class="lib-card ${alreadyAdded ? 'in-plan' : ''}" draggable="true" data-course-id="${esc(c.id)}">
              <div class="lib-card-top">
                <span class="course-code">${esc(c.id)}</span>
                <button type="button" class="lib-add-btn" data-add-id="${esc(c.id)}" aria-label="Add ${esc(c.id)} to selected semester" title="Add to selected semester">+</button>
              </div>
              <div class="lib-card-title">${esc(c.title)}</div>
              <div class="lib-card-meta tabular">
                <span>${c.credits} CR · ${hrsLabel}</span>
                ${alreadyAdded ? '<span class="badge badge-green" style="padding: 1px 6px; font-size: 0.65rem;">Added</span>' : ''}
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

function addMcatToTerm(termId) {
  const plan = getActivePlan();
  const term = plan.terms.find((t) => t.id === termId) || plan.terms[0];
  if (!term) return;
  if (term.items.some((i) => i.type === 'mcat')) {
    toast(`MCAT Preparation is already in ${term.label}`, { variant: 'warn' });
    return;
  }
  term.items.push({ uid: PlanService.makeId('item'), type: 'mcat', workload: null });
  saveActivePlan(`Added MCAT Preparation to ${term.label}`);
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
  if (item.type === 'mcat' && to.items.some((i) => i.type === 'mcat')) {
    from.items.splice(idx, 0, item);
    toast(`MCAT Preparation is already in ${to.label}`, { variant: 'warn' });
    return;
  }
  to.items.push(item);
  saveActivePlan(`Moved to ${to.label}`);
}

/* Wire Toolbar & Library Extra Controls */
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
});

mcatExtraCard.addEventListener('dragstart', (e) => {
  e.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'add-mcat' }));
  e.dataTransfer.effectAllowed = 'copy';
});

document.getElementById('btn-add-mcat').addEventListener('click', () => {
  addMcatToTerm(targetTermSelect.value);
});

mcatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!editingMcatRef) return;
  const raw = mcatHoursInput.value.trim();
  const workload = raw === '' ? null : Number(raw);
  if (workload !== null && (!Number.isFinite(workload) || workload < 0 || workload > 60)) return;
  const plan = getActivePlan();
  const oldTerm = plan.terms.find((t) => t.id === editingMcatRef.termId);
  const idx = oldTerm?.items.findIndex((i) => i.uid === editingMcatRef.uid) ?? -1;
  const targetId = mcatTermSelect.value;
  if (oldTerm && idx >= 0) {
    const updated = { ...oldTerm.items[idx], workload: workload && workload > 0 ? workload : null };
    if (targetId === oldTerm.id) {
      oldTerm.items[idx] = updated;
    } else {
      const target = plan.terms.find((t) => t.id === targetId);
      if (target && !target.items.some((i) => i.type === 'mcat')) {
        oldTerm.items.splice(idx, 1);
        target.items.push(updated);
      }
    }
  }
  editingMcatRef = null;
  mcatDialog.close();
  saveActivePlan('Updated MCAT Preparation');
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

document.getElementById('btn-print').addEventListener('click', () => window.print());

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
