import { initLayout, esc, icon, toast } from '../components/layout.js?v=5.3';
import { ReviewService } from '../services/store.js';

initLayout('');

const statsHost = document.getElementById('admin-stats');
const filterHost = document.getElementById('admin-filters');
const listHost = document.getElementById('admin-list');
const exportBtn = document.getElementById('btn-export-reviews');

let activeFilter = 'pending';
let allReviews = [];

async function load() {
  allReviews = await ReviewService.listAll();
  renderStats();
  renderFilters();
  renderList();
}

function renderStats() {
  const pending = allReviews.filter((r) => r.status === 'pending').length;
  const approved = allReviews.filter((r) => r.status === 'approved').length;
  const rejected = allReviews.filter((r) => r.status === 'rejected').length;

  statsHost.innerHTML = `
    <div class="admin-stat-card tabular"><strong>${pending}</strong><span>Pending review</span></div>
    <div class="admin-stat-card tabular"><strong>${approved}</strong><span>Approved &amp; visible</span></div>
    <div class="admin-stat-card tabular"><strong>${rejected}</strong><span>Rejected</span></div>
    <div class="admin-stat-card tabular"><strong>${allReviews.length}</strong><span>Total submissions</span></div>
  `;
}

function renderFilters() {
  const filters = [
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'all', label: 'All' },
  ];
  filterHost.innerHTML = filters
    .map(
      (f) => `
        <button type="button" class="chip" data-filter="${f.key}" aria-pressed="${activeFilter === f.key}">
          ${f.label}
        </button>
      `
    )
    .join('');

  filterHost.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      renderFilters();
      renderList();
    });
  });
}

function statusBadge(status) {
  if (status === 'approved') return '<span class="badge badge-green">Approved</span>';
  if (status === 'rejected') return '<span class="badge badge-red">Rejected</span>';
  return '<span class="badge badge-amber">Pending</span>';
}

function renderList() {
  const items = activeFilter === 'all' ? allReviews : allReviews.filter((r) => r.status === activeFilter);

  if (!items.length) {
    listHost.innerHTML = `
      <div class="empty-state">
        <h3>No ${activeFilter === 'all' ? '' : activeFilter + ' '}reviews</h3>
        <p>Reviews submitted on the Course Guide review form will appear here for moderation.</p>
      </div>
    `;
    return;
  }

  listHost.innerHTML = items
    .map(
      (r) => `
        <article class="admin-review-card">
          <div class="admin-review-head">
            <div>
              <strong style="font-size: 1.05rem; color: var(--navy-900);">${esc(r.course)}</strong>
              ${r.term ? `<span class="muted" style="font-size: var(--text-xs); margin-left: 8px;">${esc(r.term)}</span>` : ''}
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              ${statusBadge(r.status)}
              <span class="muted" style="font-size: var(--text-xs);">${new Date(r.submitted).toLocaleDateString()}</span>
            </div>
          </div>

          <div class="review-tags" style="margin-bottom: 12px;">
            <span class="badge ${r.recommend ? 'badge-green' : 'badge-neutral'}">${r.recommend ? 'Recommends' : 'Does not recommend'}</span>
            <span class="badge badge-neutral tabular">Value ${r.overall ?? '—'}/5</span>
            <span class="badge badge-neutral tabular">Difficulty ${r.difficulty ?? '—'}/5</span>
            <span class="badge badge-neutral tabular">Exams ${r.exam ?? '—'}/5</span>
            <span class="badge badge-neutral tabular">Resources ${r.resources ?? '—'}/5</span>
            <span class="badge badge-neutral tabular">~${r.workload ?? '—'} hrs/wk</span>
          </div>

          <div class="review-advice">${esc(r.advice)}</div>

          ${Array.isArray(r.concurrentCourses) && r.concurrentCourses.length
            ? `<div class="review-concurrent">Concurrent science courses: <strong>${r.concurrentCourses.map(esc).join(', ')}</strong></div>`
            : ''}

          <div class="admin-review-actions">
            ${r.status !== 'approved' ? `<button type="button" class="btn btn-primary btn-sm" data-status="approved" data-id="${esc(r.id)}">${icon('check')} Approve</button>` : ''}
            ${r.status !== 'rejected' ? `<button type="button" class="btn btn-outline btn-sm" data-status="rejected" data-id="${esc(r.id)}">Reject</button>` : ''}
            ${r.status !== 'pending' ? `<button type="button" class="btn btn-soft btn-sm" data-status="pending" data-id="${esc(r.id)}">Move to Pending</button>` : ''}
            <button type="button" class="btn btn-danger btn-sm" data-delete="${esc(r.id)}">${icon('trash')} Delete</button>
          </div>
        </article>
      `
    )
    .join('');

  listHost.querySelectorAll('[data-status]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await ReviewService.updateStatus(btn.dataset.id, btn.dataset.status);
      toast(`Review marked ${btn.dataset.status}`, { variant: 'success' });
      await load();
    });
  });

  listHost.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Permanently delete this review from browser storage?')) return;
      await ReviewService.remove(btn.dataset.delete);
      toast('Review deleted');
      await load();
    });
  });
}

exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(allReviews, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'byui-premed-reviews-export.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Exported reviews JSON', { variant: 'success' });
});

load();
