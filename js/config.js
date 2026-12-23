/**
 * Environment & feature configuration for BYUI Pre-Med Course Guide.
 *
 * Switch `backendMode` to 'supabase' once your Supabase project URL,
 * anon key, Auth moderator role, and Row-Level Security policies from
 * `supabase/schema.sql` are deployed.
 */
export const CONFIG = Object.freeze({
  version: '5.0.0-dev',
  backendMode: 'local-prototype', // 'local-prototype' | 'supabase'

  // Supabase connection settings (public anon key only — never put service_role here)
  supabase: {
    url: '',
    anonKey: '',
  },

  // Governance & privacy thresholds
  privacy: {
    // Minimum sample size before showing aggregated historical academic outcomes
    minHistoricalSampleSize: 10,
    // Threshold below which student review averages show a small-sample notice
    minStudentReviewConfidence: 5,
  },

  // Storage keys (V5 keys automatically migrate existing V4.1/V3 browser data)
  storageKeys: {
    reviews: 'premedV5Reviews',
    plans: 'premedV5Plans',
    activePlanId: 'premedV5ActivePlanId',
    legacyReviews: 'premedV3Reviews',
    legacyPlanV4: 'premedV4SemesterPlan',
    legacyPlanAlt: 'premedV3AlternatePlan',
  },

  // Feature flags
  features: {
    historicalAnalyticsPublished: false, // Enable only after institutional approval
    recommendedPrepPublished: false,     // Enable only after advisor review
  },

  contactEmail: 'mgenedavid@gmail.com',
  youtubeUrl: 'https://www.youtube.com/@RoadToMedSchoolBYU',
});
