import { initLayout, icon, esc } from '../components/layout.js';
import { COURSES, SUBJECTS } from '../data/courses.js';

initLayout('home');

const grid = document.getElementById('subject-grid');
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
          <h3>${esc(subj.short)}</h3>
          <span>${counts[subj.key]} courses</span>
        </a>
      `
    ).join('');
}
