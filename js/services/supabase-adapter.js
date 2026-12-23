/**
 * Supabase Production Adapter (Scaffold)
 *
 * Swap CONFIG.backendMode to 'supabase' after deploying `supabase/schema.sql`,
 * enabling Auth for moderators, and configuring Row-Level Security policies.
 *
 * Security reminders:
 * - Only the public `anon` key belongs in frontend config.
 * - Never place a `service_role` key in client-side code.
 * - Moderation endpoints (`updateStatus`, `remove`, `listAll`) rely on an
 *   authenticated moderator JWT enforced by Postgres RLS — not client checks.
 */

import { CONFIG } from '../config.js';

function getHeaders(accessToken = null) {
  const headers = {
    'Content-Type': 'application/json',
    apikey: CONFIG.supabase.anonKey,
    Authorization: `Bearer ${accessToken || CONFIG.supabase.anonKey}`,
  };
  return headers;
}

async function request(path, options = {}, accessToken = null) {
  if (!CONFIG.supabase.url || !CONFIG.supabase.anonKey) {
    throw new Error('Supabase credentials are not configured in js/config.js.');
  }
  const res = await fetch(`${CONFIG.supabase.url.replace(/\/$/, '')}/rest/v1/${path}`, {
    ...options,
    headers: { ...getHeaders(accessToken), ...(options.headers || {}) },
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Supabase request failed (${res.status}): ${detail}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

function mapRowToReview(row) {
  return {
    id: row.id,
    course: row.course_id,
    overall: row.overall_value,
    difficulty: row.difficulty,
    exam: row.exam_difficulty,
    resources: row.resource_usefulness,
    workload: row.weekly_hours,
    recommend: row.would_recommend,
    concurrentCourses: row.concurrent_courses || [],
    term: row.term_taken || '',
    advice: row.advice,
    status: row.status,
    submitted: row.created_at,
  };
}

export const supabaseReviewAdapter = {
  mode: 'supabase',

  async listAll(accessToken) {
    const rows = await request('course_reviews?select=*&order=created_at.desc', {}, accessToken);
    return rows.map(mapRowToReview);
  },

  async listApprovedForCourse(courseId) {
    const query = `course_reviews?select=*&course_id=eq.${encodeURIComponent(courseId)}&status=eq.approved&order=created_at.desc`;
    const rows = await request(query);
    return rows.map(mapRowToReview);
  },

  async listApprovedAll() {
    const rows = await request('course_reviews?select=*&status=eq.approved&order=created_at.desc');
    return rows.map(mapRowToReview);
  },

  async submit(payload) {
    // Public inserts only permit status='pending' via Postgres RLS policy
    const body = {
      course_id: payload.course,
      overall_value: Number(payload.overall),
      difficulty: Number(payload.difficulty),
      exam_difficulty: Number(payload.exam),
      resource_usefulness: Number(payload.resources),
      weekly_hours: Number(payload.workload),
      would_recommend: Boolean(payload.recommend),
      concurrent_courses: Array.isArray(payload.concurrentCourses) ? payload.concurrentCourses : [],
      term_taken: String(payload.term || '').trim() || null,
      advice: String(payload.advice || '').trim(),
    };
    const [row] = await request('course_reviews', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(body),
    });
    return mapRowToReview(row);
  },

  async updateStatus(id, status, accessToken) {
    const [row] = await request(
      `course_reviews?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ status, moderated_at: new Date().toISOString() }),
      },
      accessToken
    );
    return row ? mapRowToReview(row) : null;
  },

  async remove(id, accessToken) {
    await request(`course_reviews?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }, accessToken);
    return true;
  },
};
