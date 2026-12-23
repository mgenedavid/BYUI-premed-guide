/**
 * Shared Course Card component for Course Guide.
 * Clearly distinguishes approved student review metrics from zero-review state.
 */

import { esc } from './layout.js';
import { getMcatClass } from '../data/courses.js';
import { summarizeCourseReviews } from '../services/store.js';

export function renderCourseCard(course, approvedReviews = []) {
  const stats = summarizeCourseReviews(approvedReviews);
  const mcatClass = getMcatClass(course.mcat);
  const formatLabel = course.format === 'lab' ? 'Lab' : course.format === 'combined' ? 'Lecture + Lab' : 'Lecture';

  return `
    <a class="course-card" href="course.html?id=${encodeURIComponent(course.id)}">
      <div class="course-card-top">
        <span class="course-code">${esc(course.id)}</span>
        <div class="course-card-pills">
          ${course.format === 'lab' ? '<span class="badge badge-neutral">Lab</span>' : ''}
          <span class="credits-pill tabular">${course.credits} CR</span>
        </div>
      </div>

      <h3 class="course-card-title">${esc(course.title)}</h3>

      <div class="course-card-tags">
        <span class="mcat-badge ${mcatClass}">${esc(course.mcat)}</span>
        <span class="format-label">${formatLabel}</span>
        ${course.showFormerLabel && course.previousCode ? `<span class="badge badge-neutral">Formerly ${esc(course.previousCode)}</span>` : ''}
        ${course.profile?.isReferenceTemplate ? '<span class="badge badge-blue">Full guide</span>' : ''}
      </div>

      <div class="course-card-footer">
        ${stats.count > 0 ? `
          <div class="course-metrics tabular">
            <div><strong>${stats.difficulty.toFixed(1)}/5</strong><span>Difficulty</span></div>
            <div><strong>~${Math.round(stats.workload)}h</strong><span>Hrs/wk</span></div>
            <div><strong>${stats.recommendPct}%</strong><span>Recommend</span></div>
          </div>
          <span class="review-count">${stats.count} review${stats.count === 1 ? '' : 's'}</span>
        ` : `
          <div class="no-reviews-line">
            <span>No student reviews yet</span>
            <span class="card-cta">View course →</span>
          </div>
        `}
      </div>
    </a>
  `;
}
