/**
 * Historical Academic Analytics — Strict Schema & Privacy Guards
 *
 * This module defines the data contract for future university-approved,
 * FERPA-compliant aggregate analyses. NO historical academic records or
 * synthetic outcomes are bundled in this public repository.
 *
 * Future analytical pipeline:
 *   1. Data cleaning (authorized institutional environment only)
 *   2. Exploratory & descriptive statistics
 *   3. Confounder adjustment (prior GPA, completed credits, term, total load)
 *   4. Interpretable statistical modeling (validated on independent cohorts)
 *   5. Small-cell suppression (n < MIN_GROUP_SIZE hidden)
 *   6. Advisor review prior to publishing aggregated JSON/SQL views
 */

import { CONFIG } from '../config.js';

/**
 * Returns true only if an aggregate record is safe to display publicly.
 */
export function meetsDisclosureThreshold(sampleSize) {
  return (
    Number.isFinite(sampleSize) &&
    sampleSize >= CONFIG.privacy.minHistoricalSampleSize
  );
}

/**
 * Schema placeholder for Course Profile Historical Outcomes (Feature 3).
 *
 * Expected shape once approved:
 * {
 *   courseId: string,
 *   cohortWindow: string,        // e.g., "2020–2025 (approved aggregate)"
 *   sampleSize: number,          // Must be >= CONFIG.privacy.minHistoricalSampleSize
 *   averageGradePoints: number,  // 0.0–4.0
 *   gradeDistribution: { A: number, B: number, C: number, D_F: number, W: number },
 *   completionRate: number,      // 0–100
 *   withdrawalRate: number,      // 0–100
 *   retakeRate: number | null,   // 0–100
 *   reviewedByAdvising: boolean,
 * }
 */
export function getHistoricalCourseProfile(_courseId) {
  if (!CONFIG.features.historicalAnalyticsPublished) return null;
  return null;
}

/**
 * Schema placeholder for Course Combination Analysis (Feature 1).
 *
 * Expected shape once approved:
 * {
 *   courseIds: string[],         // Canonical sorted pair/triplet
 *   sampleSize: number,
 *   termGpaMean: number,
 *   termGpaRange: [number, number], // IQR or CI
 *   withdrawalRate: number,
 *   confounderNote: string,      // e.g., stratified by prior cumulative GPA & credits
 *   caveat: string,
 * }
 */
export function getCourseCombinationInsight(_courseIds) {
  if (!CONFIG.features.historicalAnalyticsPublished) return null;
  return null;
}

/**
 * Schema placeholder for Course Sequencing Analysis (Feature 2).
 * Populates the separate "Recommended Academic Preparation" block on course pages.
 */
export function getRecommendedPrep(_courseId) {
  if (!CONFIG.features.recommendedPrepPublished) return null;
  return null;
}
