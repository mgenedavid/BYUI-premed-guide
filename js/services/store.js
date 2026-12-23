/**
 * Unified Data Access Façade
 *
 * UI modules import `ReviewService` and `PlanService` from here rather than
 * calling `localStorage` or `fetch` directly.
 */

import { CONFIG } from '../config.js';
import { localReviewAdapter, localPlanAdapter } from './local-adapter.js';
import { supabaseReviewAdapter } from './supabase-adapter.js';

export const ReviewService =
  CONFIG.backendMode === 'supabase' ? supabaseReviewAdapter : localReviewAdapter;

// Plans remain local by default so students do NOT need an account to browse or plan.
export const PlanService = localPlanAdapter;

/**
 * Shared statistical helpers for approved student reviews.
 */
export function avgMetric(reviews, key) {
  const valid = reviews
    .map((r) => r[key])
    .filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v)));
  if (!valid.length) return null;
  return valid.reduce((sum, v) => sum + Number(v), 0) / valid.length;
}

export function summarizeCourseReviews(reviews) {
  const count = reviews.length;
  if (!count) {
    return {
      count: 0,
      overall: null,
      difficulty: null,
      exam: null,
      resources: null,
      workload: null,
      recommendPct: null,
      lowSample: false,
    };
  }
  const recommendCount = reviews.filter((r) => r.recommend).length;
  return {
    count,
    overall: avgMetric(reviews, 'overall'),
    difficulty: avgMetric(reviews, 'difficulty'),
    exam: avgMetric(reviews, 'exam'),
    resources: avgMetric(reviews, 'resources'),
    workload: avgMetric(reviews, 'workload'),
    recommendPct: Math.round((recommendCount / count) * 100),
    lowSample: count < CONFIG.privacy.minStudentReviewConfidence,
  };
}
