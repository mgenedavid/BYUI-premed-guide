import { initLayout, esc, icon } from '../components/layout.js';
import { COURSES, getCourse } from '../data/courses.js';
import { ReviewService } from '../services/store.js';

initLayout('courses');

const params = new URLSearchParams(window.location.search);
const course = getCourse(params.get('id') || 'BIO 180') || COURSES[0];

document.title = `Review ${course.id} · BYUI Pre-Med Course Guide`;
document.getElementById('back-link').href = `course.html?id=${encodeURIComponent(course.id)}`;
document.getElementById('course-code').textContent = course.id;
document.getElementById('course-title').textContent = course.title;

const ratingFields = document.getElementById('rating-fields');
const ratingSpecs = [
  { name: 'overall', label: 'Overall course value', hint: '1 = low · 5 = very valuable' },
  { name: 'difficulty', label: 'Overall course difficulty', hint: '1 = manageable · 5 = very demanding' },
  { name: 'exam', label: 'Exam difficulty', hint: '1 = straightforward · 5 = very challenging' },
  { name: 'resources', label: 'Resource availability', hint: '1 = limited · 5 = excellent' },
];

ratingFields.innerHTML = ratingSpecs
  .map(
    (s) => `
      <div class="field">
        <label>${esc(s.label)} *</label>
        <span class="hint">${esc(s.hint)}</span>
        <div class="rating-group" role="radiogroup" aria-label="${esc(s.label)}">
          ${[1, 2, 3, 4, 5]
            .map(
              (v) => `
                <input required type="radio" name="${s.name}" value="${v}" id="${s.name}-${v}">
                <label for="${s.name}-${v}">${v}</label>
              `
            )
            .join('')}
        </div>
      </div>
    `
  )
  .join('');

// Concurrent science course multi-chip selector
const scienceCourses = COURSES.filter((c) => c.isScience && c.id !== course.id);
const selectedConcurrent = new Set();
const concurrentSearch = document.getElementById('concurrent-search');
const concurrentChips = document.getElementById('concurrent-chips');
const concurrentSummary = document.getElementById('concurrent-summary');

function renderConcurrentChips() {
  const q = concurrentSearch.value.trim().toLowerCase();
  const visible = scienceCourses.filter((c) =>
    !q ? true : `${c.id} ${c.title}`.toLowerCase().replace(/\s/g,'').includes(q.replace(/\s/g,''))
  );
  concurrentChips.innerHTML = visible
    .map(
      (c) => `
        <button type="button" class="concurrent-chip" data-cid="${esc(c.id)}" aria-pressed="${selectedConcurrent.has(c.id)}">
          ${esc(c.id)}
        </button>
      `
    )
    .join('');

  concurrentChips.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.cid;
      if (selectedConcurrent.has(id)) selectedConcurrent.delete(id);
      else selectedConcurrent.add(id);
      renderConcurrentChips();
      concurrentSummary.textContent = selectedConcurrent.size
        ? `Selected: ${[...selectedConcurrent].join(', ')}`
        : 'None selected';
    });
  });
}

concurrentSearch.addEventListener('input', renderConcurrentChips);
renderConcurrentChips();

// Live character count
const adviceInput = document.getElementById('advice');
const charCount = document.getElementById('char-count');
adviceInput.addEventListener('input', () => {
  charCount.textContent = `${adviceInput.value.length} / 1500`;
});

// Form submission
const form = document.getElementById('review-form');
const msg = document.getElementById('submit-msg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = new FormData(form);

  // Basic anti-spam honeypot check
  if (data.get('website_url')) {
    return;
  }

  const submitBtn = document.getElementById('submit-btn');
  submitBtn.disabled = true;

  try {
    await ReviewService.submit({
      course: course.id,
      overall: Number(data.get('overall')),
      difficulty: Number(data.get('difficulty')),
      exam: Number(data.get('exam')),
      resources: Number(data.get('resources')),
      workload: Number(data.get('workload')),
      recommend: data.get('recommend') === 'yes',
      term: String(data.get('term') || '').trim(),
      concurrentCourses: [...selectedConcurrent],
      advice: String(data.get('advice') || '').trim(),
    });

    form.reset();
    selectedConcurrent.clear();
    concurrentSummary.textContent = 'None selected';
    charCount.textContent = '0 / 1500';
    renderConcurrentChips();

    msg.innerHTML = `
      <div class="callout green" style="margin-top: 20px;">
        ${icon('check')}
        <div>
          <strong>Thank you — review submitted for moderation.</strong><br>
          In this static prototype, reviews are stored locally in your browser and remain hidden from the course page until approved in the moderation queue.
          <div style="margin-top: 10px;">
            <a class="btn btn-soft btn-sm" href="course.html?id=${encodeURIComponent(course.id)}">Return to ${esc(course.id)}</a>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    msg.innerHTML = `
      <div class="callout danger" style="margin-top: 20px;">
        ${icon('alert')}
        <div>Could not save review: ${esc(err.message)}</div>
      </div>
    `;
  } finally {
    submitBtn.disabled = false;
  }
});
