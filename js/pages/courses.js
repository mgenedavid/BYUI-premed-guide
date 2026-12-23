import { initLayout, esc } from '../components/layout.js';
import { renderCourseCard } from '../components/course-card.js';
import { COURSES, SUBJECTS } from '../data/courses.js';
import { ReviewService, summarizeCourseReviews } from '../services/store.js';

initLayout('courses');

const params = new URLSearchParams(window.location.search);
let state = {
  subject: SUBJECTS[params.get('subject')] ? params.get('subject') : 'all',
  q: params.get('q') || '',
  mcat: params.get('mcat') || 'all',
  format: params.get('format') || 'all',
  sort: params.get('sort') || 'code',
};

const reviewing = params.get('review') === '1';
if (reviewing) {
  document.querySelector('h1').textContent = 'Choose a course to review';
  document.querySelector('.page-header p').innerHTML = 'Select a class you’ve taken. <a href="courses.html">Return to browsing</a>';
}
const searchInput = document.getElementById('search');
const clearSearchBtn = document.getElementById('clear-search');
const mcatSelect = document.getElementById('mcat');
const formatSelect = document.getElementById('format');
const sortSelect = document.getElementById('sort');
const chipsHost = document.getElementById('subject-chips');
const countEl = document.getElementById('results-count');
const clearAllBtn = document.getElementById('clear-all');
const grid = document.getElementById('course-grid');

let reviewsByCourse = {};

function syncUrl() {
  const next = new URLSearchParams();
  if (reviewing) next.set('review','1');
  if (state.subject !== 'all') next.set('subject', state.subject);
  if (state.q.trim()) next.set('q', state.q.trim());
  if (state.mcat !== 'all') next.set('mcat', state.mcat);
  if (state.format !== 'all') next.set('format', state.format);
  if (state.sort !== 'code') next.set('sort', state.sort);
  const qs = next.toString();
  history.replaceState(null, '', qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
}

function hasActiveFilters() {
  return (
    state.subject !== 'all' ||
    state.q.trim() !== '' ||
    state.mcat !== 'all' ||
    state.format !== 'all' ||
    state.sort !== 'code'
  );
}

function renderChips() {
  const allButtons = [
    { key: 'all', label: 'All Courses' },
    ...Object.values(SUBJECTS).map((s) => ({ key: s.key, label: s.name })),
  ];
  chipsHost.innerHTML = allButtons
    .map(
      (b) => `
        <button type="button" class="chip" data-subject="${esc(b.key)}" aria-pressed="${state.subject === b.key}">
          ${esc(b.label)}
        </button>
      `
    )
    .join('');

  chipsHost.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.subject = btn.dataset.subject;
      renderChips();
      render();
    });
  });
}

function getFilteredCourses() {
  const query = state.q.trim().toLowerCase();
  const filtered = COURSES.filter((c) => {
    if (state.subject !== 'all' && c.subject !== state.subject) return false;
    if (state.mcat !== 'all' && c.mcat !== state.mcat) return false;
    if (state.format !== 'all' && c.format !== state.format) return false;
    if (query) {
      const haystack = [
        c.id,
        c.title,
        SUBJECTS[c.subject]?.name || '',
        c.mcat,
        c.overview || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.replace(/\s/g,'').includes(query.replace(/\s/g,''))) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    switch (state.sort) {
      case 'title':
        return a.title.localeCompare(b.title);
      case 'credits':
        return b.credits - a.credits || a.id.localeCompare(b.id, undefined, { numeric: true });
      case 'difficulty': {
        const da = summarizeCourseReviews(reviewsByCourse[a.id] || []).difficulty ?? -1;
        const db = summarizeCourseReviews(reviewsByCourse[b.id] || []).difficulty ?? -1;
        return db - da || a.id.localeCompare(b.id, undefined, { numeric: true });
      }
      default:
        return a.id.localeCompare(b.id, undefined, { numeric: true });
    }
  });

  return filtered;
}

function render() {
  syncUrl();
  clearSearchBtn.hidden = !state.q;
  clearAllBtn.hidden = !hasActiveFilters();

  const matches = getFilteredCourses();
  countEl.textContent = `Showing ${matches.length} of ${COURSES.length} courses`;

  if (!matches.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>No matching courses</h3>
        <p>Try broadening your search term or clearing one of your active filters.</p>
        <button type="button" class="btn btn-primary btn-sm" id="empty-reset-btn">Clear all filters</button>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
    return;
  }

  grid.innerHTML = matches.map((c) => renderCourseCard(c, reviewsByCourse[c.id] || [], reviewing)).join('');
}

function resetFilters() {
  state = { subject: 'all', q: '', mcat: 'all', format: 'all', sort: 'code' };
  searchInput.value = '';
  mcatSelect.value = 'all';
  formatSelect.value = 'all';
  sortSelect.value = 'code';
  renderChips();
  render();
}

searchInput.value = state.q;
mcatSelect.value = state.mcat;
formatSelect.value = state.format;
sortSelect.value = state.sort;

searchInput.addEventListener('input', () => {
  state.q = searchInput.value;
  render();
});

clearSearchBtn.addEventListener('click', () => {
  state.q = '';
  searchInput.value = '';
  searchInput.focus();
  render();
});

mcatSelect.addEventListener('change', () => {
  state.mcat = mcatSelect.value;
  render();
});

formatSelect.addEventListener('change', () => {
  state.format = formatSelect.value;
  render();
});

sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  render();
});

clearAllBtn.addEventListener('click', resetFilters);

renderChips();
render();

// Load approved student reviews asynchronously so backend swap is seamless
ReviewService.listApprovedAll()
  .then((all) => {
    reviewsByCourse = all.reduce((acc, r) => {
      (acc[r.course] ||= []).push(r);
      return acc;
    }, {});
    render();
  })
  .catch(() => {
    // Keep course catalog visible even if remote review fetch fails
  });
