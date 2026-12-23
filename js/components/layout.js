/**
 * Shared layout shell, icons, escaping utilities, and toast notifications.
 */

import { CONFIG } from '../config.js';

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);
}

export const ICONS = Object.freeze({
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Zm16 0A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5v-16Z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><path d="M7 2v3m10-3v3M3 9h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/></svg>',
  compass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m12 7 2.8 5-2.8 5-2.8-5L12 7Z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3 20 6v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6l8-3Z"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="m12 3 9.5 17H2.5L12 3Zm0 6v5m0 3h.01"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  external: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6m-1-5-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M6 9V4h12v5M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M6 14h12v6H6v-6Z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 4v12m0 0-4-4m4 4 4-4M4 20h16"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 20h16"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  grip: '<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16m-10 4v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  layers: '<svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></svg>',
  // Subject icons
  BIO: '<svg viewBox="0 0 24 24"><path d="M7 3c8 3 2 15 10 18M17 3C9 6 15 18 7 21M8.5 7h7M7.5 12h9M8.5 17h7"/></svg>',
  CHEM: '<svg viewBox="0 0 24 24"><path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M8.2 15h7.6"/></svg>',
  PH: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-60 12 12)"/></svg>',
  MATH: '<svg viewBox="0 0 24 24"><path d="M4 19V9m5 10V5m5 14v-7m5 7V3"/></svg>',
  SOC: '<svg viewBox="0 0 24 24"><path d="M9.2 4a2.8 2.8 0 0 0-2.8 2.8V8a2.8 2.8 0 0 0 0 5.6v1.6A2.8 2.8 0 0 0 9.2 18c1.5 0 2.8-1.2 2.8-2.8V6.8C12 5.2 10.7 4 9.2 4Zm5.6 0A2.8 2.8 0 0 1 17.6 6.8V8a2.8 2.8 0 0 1 0 5.6v1.6A2.8 2.8 0 0 1 14.8 18c-1.5 0-2.8-1.2-2.8-2.8V6.8C12 5.2 13.3 4 14.8 4Z"/></svg>',
  ENG: '<svg viewBox="0 0 24 24"><path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Zm9-11 3 3"/></svg>',
});

export function icon(name, className = '') {
  return `<span class="icon ${className}" aria-hidden="true">${ICONS[name] || ICONS.book}</span>`;
}

/**
 * Renders topbar, optional honest prototype ribbon, footer, and reveal observer.
 * Admin page is intentionally excluded from all public navigation.
 */
export function initLayout(activePage = '') {
  const navItems = [
    { key: 'courses', href: 'courses.html', label: 'Course Guide' },
    { key: 'planner', href: 'planner.html', label: 'Semester Planner' },
    { key: 'roadmap', href: 'roadmap.html', label: 'Academic Pathways' },
  ];

  // Skip link for keyboard accessibility
  if (!document.querySelector('.skip-link')) {
    const skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#main-content';
    skip.textContent = 'Skip to main content';
    document.body.prepend(skip);
  }

  const navHost = document.querySelector('[data-nav]');
  if (navHost) {
    const isPrototype = CONFIG.backendMode === 'local-prototype';
    navHost.innerHTML = `
      ${isPrototype ? `
        <div class="site-notice" role="note">
          Independent student-built prototype — not officially affiliated with BYU-Idaho.
          Reviews and plans currently save locally in your browser.
          <a href="trust.html">Data &amp; Transparency</a>
        </div>
      ` : ''}
      <header class="topbar" id="site-header">
        <div class="topbar-inner">
          <a class="brand" href="index.html" aria-label="BYUI Pre-Med Course Guide home">
            <span class="brandmark" aria-hidden="true">P</span>
            <span class="brand-label">
              <span>BYUI Pre-Med</span>
              <small>Course Guide</small>
            </span>
          </a>
          <button class="menu-toggle" type="button" id="menu-toggle" aria-expanded="false" aria-controls="primary-nav" aria-label="Toggle navigation menu">
            ${icon('menu')}
            <span>Menu</span>
          </button>
          <nav id="primary-nav" aria-label="Primary">
            ${navItems
              .map(
                (item) => `<a href="${item.href}"${activePage === item.key ? ' aria-current="page"' : ''}>${item.label}</a>`
              )
              .join('')}
          </nav>
        </div>
      </header>
    `;

    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    if (header && toggle) {
      toggle.addEventListener('click', () => {
        const open = header.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && header.classList.contains('open')) {
          header.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });
    }
  }

  const footHost = document.querySelector('[data-foot]');
  if (footHost) {
    footHost.innerHTML = `
      <footer class="site-footer">
        <div class="footer-inner">
          <div class="footer-col">
            <div class="footer-brand">BYUI Pre-Med Course Guide</div>
            <p>
              An independent, free, student-built resource helping BYU-Idaho pre-med students
              choose courses and plan balanced semesters alongside academic advising.
            </p>
          </div>
          <div class="footer-col">
            <h4>Explore</h4>
            <ul class="footer-links">
              <li><a href="courses.html">Course Guide</a></li>
              <li><a href="planner.html">Semester Planner</a></li>
              <li><a href="roadmap.html">Academic Pathways</a></li>
              <li><a href="about.html">About This Project</a></li>
              <li><a href="trust.html">Trust &amp; Transparency</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Contact &amp; Community</h4>
            <ul class="footer-links">
              <li><a href="mailto:${esc(CONFIG.contactEmail)}">${esc(CONFIG.contactEmail)}</a></li>
              <li><a href="${esc(CONFIG.youtubeUrl)}" target="_blank" rel="noopener noreferrer">Road to Med School (BYUI) ↗</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 BYUI Pre-Med Course Guide · Prototype v5.0</span>
          <span>Not an official BYU-Idaho website. Always confirm requirements with official advising and the current catalog.</span>
        </div>
      </footer>
    `;
  }

  observeReveals();
}

export function observeReveals(root = document) {
  const els = root.querySelectorAll('.reveal:not(.shown)');
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('shown'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('shown');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06 }
  );
  els.forEach((el) => io.observe(el));
}

let toastRegion = null;
export function toast(message, { variant = 'default', actionLabel = null, onAction = null, duration = 3800 } = {}) {
  if (!toastRegion) {
    toastRegion = document.createElement('div');
    toastRegion.className = 'toast-region';
    toastRegion.setAttribute('role', 'status');
    toastRegion.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastRegion);
  }
  const el = document.createElement('div');
  el.className = `toast ${variant}`;
  el.innerHTML = `<span>${esc(message)}</span>`;
  if (actionLabel && typeof onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => {
      onAction();
      el.remove();
    });
    el.appendChild(btn);
  }
  if (toastRegion.children.length >= 2) {
    toastRegion.firstElementChild?.remove();
  }
  toastRegion.appendChild(el);
  setTimeout(() => {
    if (el.isConnected) el.remove();
  }, duration);
}
