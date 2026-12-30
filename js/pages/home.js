import { initLayout, icon, esc } from '../components/layout.js?v=5.3';
import { COURSES, SUBJECTS } from '../data/courses.js';

initLayout('home');

const grid = document.getElementById('subject-grid');
const courseCountEl = document.getElementById('stat-course-count');

if (courseCountEl) {
  courseCountEl.textContent = String(COURSES.length);
}

if (grid) {
  const counts = COURSES.reduce((acc, c) => {
    acc[c.subject] = (acc[c.subject] || 0) + 1;
    return acc;
  }, {});

  grid.innerHTML = Object.values(SUBJECTS)
    .map(
      (subj) => `
        <a class="subject-card" href="courses.html?subject=${encodeURIComponent(subj.key)}">
          <div class="subject-card-art">${icon(subj.key)}</div>
          <div class="subject-card-head">
            <h3>${esc(subj.short)}</h3>
            <span class="subject-count tabular">${counts[subj.key] || 0}</span>
          </div>
          <p>${esc(subj.desc)}</p>
          <span class="subject-cta">Browse ${esc(subj.short.split(' ')[0].toLowerCase())} →</span>
        </a>
      `
    )
    .join('');
}

// Inline review picker: jumps straight to rate.html?id=<COURSE>
const reviewForm = document.getElementById('cta-review-form');
const reviewSelect = document.getElementById('cta-course-select');

if (reviewSelect) {
  const bySubject = Object.values(SUBJECTS).map((subj) => {
    const items = COURSES
      .filter((c) => c.subject === subj.key)
      .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    return `
      <optgroup label="${esc(subj.name)}">
        ${items.map((c) => `<option value="${esc(c.id)}">${esc(c.id)} — ${esc(c.title)}</option>`).join('')}
      </optgroup>
    `;
  });
  reviewSelect.insertAdjacentHTML('beforeend', bySubject.join(''));
}

if (reviewForm && reviewSelect) {
  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const courseId = reviewSelect.value;
    if (!courseId) {
      reviewSelect.focus();
      return;
    }
    window.location.href = `rate.html?id=${encodeURIComponent(courseId)}`;
  });
}
