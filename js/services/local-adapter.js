/**
 * LocalStorage Prototype Adapter (V5.0)
 *
 * Implements the full ReviewStore and PlanStore contract in the browser so
 * the site remains 100% functional on GitHub Pages without a backend.
 *
 * Automatically migrates existing V4.1/V3 browser data on first load without
 * deleting old keys.
 */

import { CONFIG } from '../config.js';

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function makeId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/* --------------------------------------------------------------------------
   Reviews
   -------------------------------------------------------------------------- */

function loadRawReviews() {
  const { reviews, legacyReviews } = CONFIG.storageKeys;
  let list = safeParse(localStorage.getItem(reviews), null);

  if (list === null) {
    const legacy = safeParse(localStorage.getItem(legacyReviews), []);
    if (Array.isArray(legacy) && legacy.length) {
      list = legacy.map((r) => ({
        id: r.id ?? makeId('rev'),
        course: r.course,
        overall: Number(r.overall) || null,
        difficulty: Number(r.difficulty) || null,
        exam: Number(r.exam) || null,
        resources: r.resources != null ? Number(r.resources) : null,
        workload: r.workload != null ? Number(r.workload) : null,
        recommend: Boolean(r.recommend),
        concurrentCourses: Array.isArray(r.concurrentCourses) ? r.concurrentCourses : [],
        term: r.term || '',
        advice: String(r.advice || ''),
        status: ['pending', 'approved', 'rejected'].includes(r.status) ? r.status : 'pending',
        submitted: r.submitted || new Date().toISOString(),
      }));
      localStorage.setItem(reviews, JSON.stringify(list));
    } else {
      list = [];
    }
  }
  return Array.isArray(list) ? list : [];
}

function saveRawReviews(list) {
  localStorage.setItem(CONFIG.storageKeys.reviews, JSON.stringify(list));
}

export const localReviewAdapter = {
  mode: 'local-prototype',

  async listAll() {
    return loadRawReviews().sort((a, b) => new Date(b.submitted) - new Date(a.submitted));
  },

  async listApprovedForCourse(courseId) {
    return loadRawReviews()
      .filter((r) => r.course === courseId && r.status === 'approved')
      .sort((a, b) => new Date(b.submitted) - new Date(a.submitted));
  },

  async listApprovedAll() {
    return loadRawReviews().filter((r) => r.status === 'approved');
  },

  async submit(payload) {
    const list = loadRawReviews();
    const record = {
      id: makeId('rev'),
      course: payload.course,
      overall: Number(payload.overall),
      difficulty: Number(payload.difficulty),
      exam: Number(payload.exam),
      resources: Number(payload.resources),
      workload: Number(payload.workload),
      recommend: Boolean(payload.recommend),
      concurrentCourses: Array.isArray(payload.concurrentCourses) ? payload.concurrentCourses : [],
      term: String(payload.term || '').trim(),
      advice: String(payload.advice || '').trim(),
      status: 'pending',
      submitted: new Date().toISOString(),
    };
    list.unshift(record);
    saveRawReviews(list);
    return record;
  },

  async updateStatus(id, status) {
    if (!['pending', 'approved', 'rejected'].includes(status)) return null;
    const list = loadRawReviews();
    const target = list.find((r) => String(r.id) === String(id));
    if (!target) return null;
    target.status = status;
    target.moderatedAt = new Date().toISOString();
    saveRawReviews(list);
    return target;
  },

  async remove(id) {
    const list = loadRawReviews();
    const next = list.filter((r) => String(r.id) !== String(id));
    saveRawReviews(next);
    return next.length !== list.length;
  },
};

/* --------------------------------------------------------------------------
   Semester Plans (multi-plan support: Plan A, Plan B, Pathway imports)
   -------------------------------------------------------------------------- */

function defaultPlan(name = 'Plan A') {
  return {
    id: makeId('plan'),
    name,
    updatedAt: new Date().toISOString(),
    terms: [
      { id: makeId('term'), label: 'Semester 1', items: [] },
    ],
  };
}

function migrateLegacyPlanObject(raw, name) {
  if (!raw || typeof raw !== 'object') return null;
  const termNames = Array.isArray(raw.years)
    ? raw.years.flatMap((y) => (Array.isArray(y?.[1]) ? y[1] : []))
    : Object.keys(raw.terms || {});
  const uniqueNames = [...new Set(termNames)].filter(Boolean);
  if (!uniqueNames.length) return null;

  const terms = uniqueNames.map((label) => {
    const items = Array.isArray(raw.terms?.[label]) ? raw.terms[label] : [];
    return {
      id: makeId('term'),
      label,
      items: items.map((item) =>
        item.type === 'other'
          ? {
              uid: makeId('item'),
              type: 'other',
              name: String(item.name || 'Custom Course'),
              credits: Number(item.credits) || 0,
              workload: Number(item.workload) || 3,
            }
          : {
              uid: makeId('item'),
              type: 'course',
              id: item.id,
            }
      ),
    };
  });

  return {
    id: makeId('plan'),
    name,
    updatedAt: new Date().toISOString(),
    terms,
  };
}

function loadPlans() {
  const { plans, legacyPlanV4, legacyPlanAlt } = CONFIG.storageKeys;
  let list = safeParse(localStorage.getItem(plans), null);

  if (list === null) {
    list = [];
    const migratedMain = migrateLegacyPlanObject(
      safeParse(localStorage.getItem(legacyPlanV4), null),
      'My Plan (Migrated)'
    );
    const migratedAlt = migrateLegacyPlanObject(
      safeParse(localStorage.getItem(legacyPlanAlt), null),
      'Alternate Copy (Migrated)'
    );
    if (migratedMain) list.push(migratedMain);
    if (migratedAlt) list.push(migratedAlt);
    if (!list.length) list.push(defaultPlan('Plan A'));
    localStorage.setItem(plans, JSON.stringify(list));
    localStorage.setItem(CONFIG.storageKeys.activePlanId, list[0].id);
  }

  if (!Array.isArray(list) || !list.length) {
    list = [defaultPlan('Plan A')];
    localStorage.setItem(plans, JSON.stringify(list));
  }
  return list;
}

function savePlans(list) {
  localStorage.setItem(CONFIG.storageKeys.plans, JSON.stringify(list));
}

export const localPlanAdapter = {
  getAll() {
    return loadPlans();
  },

  getActiveId() {
    const plans = loadPlans();
    const stored = localStorage.getItem(CONFIG.storageKeys.activePlanId);
    if (stored && plans.some((p) => p.id === stored)) return stored;
    localStorage.setItem(CONFIG.storageKeys.activePlanId, plans[0].id);
    return plans[0].id;
  },

  setActiveId(id) {
    localStorage.setItem(CONFIG.storageKeys.activePlanId, id);
  },

  save(plan) {
    const list = loadPlans();
    const idx = list.findIndex((p) => p.id === plan.id);
    const updated = { ...plan, updatedAt: new Date().toISOString() };
    if (idx >= 0) list[idx] = updated;
    else list.push(updated);
    savePlans(list);
    return updated;
  },

  create(name, terms = null) {
    const list = loadPlans();
    const plan = {
      id: makeId('plan'),
      name: name || `Plan ${String.fromCharCode(65 + list.length)}`,
      updatedAt: new Date().toISOString(),
      terms: terms
        ? terms.map((t) => ({
            id: makeId('term'),
            label: t.label,
            items: t.items.map((item) => ({ ...item, uid: makeId('item') })),
          }))
        : [{ id: makeId('term'), label: 'Semester 1', items: [] }],
    };
    list.push(plan);
    savePlans(list);
    localStorage.setItem(CONFIG.storageKeys.activePlanId, plan.id);
    return plan;
  },

  duplicate(planId, newName) {
    const list = loadPlans();
    const source = list.find((p) => p.id === planId);
    if (!source) return null;
    const copy = {
      id: makeId('plan'),
      name: newName || `${source.name} (Copy)`,
      updatedAt: new Date().toISOString(),
      terms: source.terms.map((t) => ({
        id: makeId('term'),
        label: t.label,
        items: t.items.map((i) => ({ ...i, uid: makeId('item') })),
      })),
    };
    list.push(copy);
    savePlans(list);
    localStorage.setItem(CONFIG.storageKeys.activePlanId, copy.id);
    return copy;
  },

  remove(planId) {
    let list = loadPlans();
    if (list.length <= 1) return false;
    list = list.filter((p) => p.id !== planId);
    savePlans(list);
    if (this.getActiveId() === planId || !list.some((p) => p.id === this.getActiveId())) {
      localStorage.setItem(CONFIG.storageKeys.activePlanId, list[0].id);
    }
    return true;
  },

  makeId,
};
