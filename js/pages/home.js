import { initLayout, icon, esc } from '../components/layout.js';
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
