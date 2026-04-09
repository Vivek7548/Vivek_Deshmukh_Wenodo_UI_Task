/* ═══════════════════════════════════════
   WENODO DASHBOARD — script.js
═══════════════════════════════════════ */

/* ── Loader ── */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const firstVisitKey = 'wenodo-first-visit-done';
  const isFirstVisit = !localStorage.getItem(firstVisitKey);
  const hideDelay = isFirstVisit ? 920 : 320;

  if (isFirstVisit) {
    loader.classList.add('first-visit');
    localStorage.setItem(firstVisitKey, '1');
  }

  setTimeout(() => {
    loader.classList.add('hide');
  }, hideDelay);

  setupAOSLikeReveal();
});

/* ── Dark Mode Toggle ── */
const themeToggle = document.getElementById('themeToggle');
const themeIcon   = document.getElementById('themeIcon');
const html        = document.documentElement;

// Permanent dark mode
html.setAttribute('data-theme', 'dark');
localStorage.setItem('wenodo-theme', 'dark');
updateThemeIcon('dark');

function updateThemeIcon(theme) {
  if (themeIcon) {
    themeIcon.className = theme === 'dark' ? 'fa fa-sun' : 'fa fa-moon';
  }
}

/* ── Sidebar Toggle ── */
const sidebar       = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mainWrapper   = document.getElementById('mainWrapper');

function isMobileSidebarMode() {
  return window.innerWidth < 992;
}

function removeSidebarOverlay() {
  const overlay = document.querySelector('.sidebar-overlay');
  if (overlay) overlay.remove();
}

function ensureSidebarOverlay() {
  if (!isMobileSidebarMode()) return null;

  let overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', closeSidebar);
  }

  return overlay;
}

function closeMobileSidebar() {
  if (!sidebar) return;
  sidebar.classList.remove('open');
  removeSidebarOverlay();
}

function openMobileSidebar() {
  if (!sidebar) return;
  sidebar.classList.add('open');
  ensureSidebarOverlay();
}

function closeDesktopSidebar() {
  if (!sidebar || !mainWrapper) return;
  sidebar.classList.add('collapsed');
  mainWrapper.classList.add('expanded');
}

function openDesktopSidebar() {
  if (!sidebar || !mainWrapper) return;
  sidebar.classList.remove('collapsed');
  mainWrapper.classList.remove('expanded');
}

function closeSidebar() {
  if (isMobileSidebarMode()) {
    closeMobileSidebar();
  } else {
    closeDesktopSidebar();
  }
}

function openSidebar() {
  if (isMobileSidebarMode()) {
    openMobileSidebar();
  } else {
    openDesktopSidebar();
  }
}

function setInitialSidebarState() {
  if (!sidebar || !mainWrapper) return;
  closeMobileSidebar();
  closeDesktopSidebar();
}

if (sidebarToggle && sidebar && mainWrapper) {
  sidebarToggle.addEventListener('click', () => {
    const sidebarIsOpen = isMobileSidebarMode()
      ? sidebar.classList.contains('open')
      : !sidebar.classList.contains('collapsed');

    if (sidebarIsOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  });
}

if (sidebar) {
  document.addEventListener('pointerdown', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;

    const clickedInsideSidebar = sidebar.contains(target);
    const clickedToggle = Boolean(sidebarToggle && sidebarToggle.contains(target));

    if (clickedInsideSidebar || clickedToggle) return;

    if (isMobileSidebarMode() && sidebar.classList.contains('open')) {
      closeSidebar();
    }

    if (!isMobileSidebarMode() && !sidebar.classList.contains('collapsed')) {
      closeSidebar();
    }
  });

  document.querySelectorAll('.sb-link').forEach((link) => {
    link.addEventListener('click', closeSidebar);
  });

  window.addEventListener('hashchange', closeSidebar);
  window.addEventListener('popstate', closeSidebar);
}

window.addEventListener('resize', () => {
  if (!sidebar || !mainWrapper) return;

  if (isMobileSidebarMode()) {
    closeMobileSidebar();
    sidebar.classList.remove('collapsed');
    mainWrapper.classList.remove('expanded');
  } else {
    closeMobileSidebar();
    closeDesktopSidebar();
  }
});

setInitialSidebarState();

/* ── Worklist Toggle ── */
function toggleWorklist(el) {
  el.classList.toggle('open');
}

/* ── Reminder Checkboxes ── */
document.querySelectorAll('.reminder-check').forEach(checkbox => {
  checkbox.addEventListener('change', function () {
    const item = this.closest('.reminder-item');
    item.classList.toggle('done', this.checked);
  });
});

/* ── App Item Tooltips ── */
const tooltip = document.getElementById('customTooltip');

document.querySelectorAll('.app-item[data-tooltip]').forEach(item => {
  item.addEventListener('mouseenter', (e) => {
    if (!tooltip) return;
    tooltip.textContent = item.getAttribute('data-tooltip');
    tooltip.classList.add('show');
    positionTooltip(e);
  });
  item.addEventListener('mousemove', (e) => {
    if (!tooltip) return;
    positionTooltip(e);
  });
  item.addEventListener('mouseleave', () => {
    if (!tooltip) return;
    tooltip.classList.remove('show');
  });
});

function positionTooltip(e) {
  if (!tooltip) return;
  tooltip.style.left = (e.clientX + 10) + 'px';
  tooltip.style.top  = (e.clientY - 30) + 'px';
}

/* ── Dynamic Date (keep numbers fresh) ── */
function updateDate() {
  const now   = new Date();
  const days  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];
  const dayEl = document.querySelector('.date-day');
  const numEl = document.querySelector('.date-number');
  const monEl = document.querySelector('.date-month');
  if (dayEl)  dayEl.textContent  = days[now.getDay()];
  if (numEl)  numEl.textContent  = now.getDate();
  if (monEl)  monEl.textContent  = months[now.getMonth()];
}
updateDate();

/* ── App Item Click Ripple ── */
document.querySelectorAll('.app-item').forEach(item => {
  item.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    const rect   = this.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);
    ripple.style.cssText = `
      position:absolute;
      width:${size}px; height:${size}px;
      left:${e.clientX - rect.left - size/2}px;
      top:${e.clientY - rect.top - size/2}px;
      background:rgba(14,165,233,0.25);
      border-radius:50%;
      transform:scale(0);
      animation:rippleAnim 0.55s cubic-bezier(0.23, 1, 0.32, 1);
      pointer-events:none;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 560);
  });
});

// Ripple keyframe injection
const style = document.createElement('style');
style.textContent = `
  @keyframes rippleAnim {
    to { transform:scale(2.5); opacity:0; }
  }
`;
document.head.appendChild(style);

/* ── Create Reminder Button ── */
const createReminderButton = document.querySelector('.btn-create');
if (createReminderButton) {
  createReminderButton.addEventListener('click', () => {
    const label = prompt('Enter reminder text:');
    if (!label) return;
    const list = document.querySelector('.reminder-list');
    if (!list) return;

    const item = document.createElement('div');
    item.className = 'reminder-item';
    item.innerHTML = `
      <input type="checkbox" class="reminder-check" title="Mark ${label} reminder" aria-label="Mark ${label} reminder"/>
      <span class="reminder-label">${label}</span>
      <span class="reminder-time"><i class="fa fa-clock"></i> Daily, 22:00</span>
    `;

    const checkbox = item.querySelector('.reminder-check');
    if (checkbox) {
      checkbox.addEventListener('change', function() {
        item.classList.toggle('done', this.checked);
      });
    }

    list.appendChild(item);
    item.style.setProperty('--aos-x', '0px');
    item.style.setProperty('--aos-y', '10px');
    item.style.setProperty('--aos-scale', '0.994');
    item.style.setProperty('--aos-rotate', '0deg');
    item.style.setProperty('--aos-duration', '700ms');
    item.style.setProperty('--aos-delay', '0ms');
    item.dataset.aosVariant = 'reminder-fade';
    item.classList.add('aos-enter');
    requestAnimationFrame(() => {
      item.classList.add('aos-visible');
    });
  });
}

/* ── AOS-like reveal for all dashboard components ── */
function setupAOSLikeReveal() {
  const targetSelector = [
    '.top-nav',
    '.sidebar',
    '.dashboard-content > .row',
    '.card-glass',
    '.card-weather',
    '.module-card',
    '.app-item',
    '.event-item',
    '.forecast-item',
    '.reminder-item',
    '.worklist-item',
    '.announcement-item'
  ].join(', ');

  const targets = Array.from(document.querySelectorAll(targetSelector)).filter((el) => {
    if (!(el instanceof HTMLElement)) return false;
    if (el.id === 'loader' || el.closest('#loader')) return false;
    if (el.dataset.aosBound === '1') return false;
    return true;
  });

  if (!targets.length) return;

  const animationProfiles = {
    'soft-up':            { x: '0px',   y: '18px', scale: '0.987', rotate: '0deg',    duration: '760ms' },
    'nav-drop':           { x: '0px',   y: '-20px', scale: '0.992', rotate: '0deg',   duration: '680ms' },
    'sidebar-slide':      { x: '-28px', y: '0px', scale: '0.99',  rotate: '0deg',     duration: '760ms' },
    'finance-section':    { x: '0px',   y: '24px', scale: '0.985', rotate: '0deg',    duration: '820ms' },
    'ops-section':        { x: '24px',  y: '0px', scale: '0.985', rotate: '0deg',     duration: '820ms' },
    'analytics-section':  { x: '0px',   y: '18px', scale: '0.95',  rotate: '0deg',    duration: '880ms' },
    'people-section':     { x: '-16px', y: '12px', scale: '0.978', rotate: '-1deg',   duration: '850ms' },
    'utilities-section':  { x: '16px',  y: '12px', scale: '0.978', rotate: '1deg',    duration: '850ms' },
    'weather-float':      { x: '0px',   y: '26px', scale: '0.982', rotate: '0deg',    duration: '920ms' },
    'worklist-slide':     { x: '16px',  y: '0px', scale: '0.99',  rotate: '0deg',     duration: '720ms' },
    'reminder-fade':      { x: '0px',   y: '10px', scale: '0.994', rotate: '0deg',    duration: '700ms' },
    'micro-fade':         { x: '0px',   y: '8px',  scale: '0.995', rotate: '0deg',    duration: '640ms' },
    'finance-lift':       { x: '0px',   y: '22px', scale: '0.985', rotate: '0deg',    duration: '800ms' },
    'finance-left':       { x: '-18px', y: '10px', scale: '0.988', rotate: '-0.8deg', duration: '820ms' },
    'finance-right':      { x: '18px',  y: '10px', scale: '0.988', rotate: '0.8deg',  duration: '820ms' },
    'finance-pop':        { x: '0px',   y: '14px', scale: '0.94',  rotate: '0deg',    duration: '860ms' },
    'ops-left':           { x: '-18px', y: '0px',  scale: '0.99',  rotate: '0deg',    duration: '780ms' },
    'ops-right':          { x: '18px',  y: '0px',  scale: '0.99',  rotate: '0deg',    duration: '780ms' },
    'ops-pop':            { x: '0px',   y: '12px', scale: '0.95',  rotate: '0deg',    duration: '840ms' },
    'ops-rise':           { x: '0px',   y: '20px', scale: '0.987', rotate: '0deg',    duration: '800ms' }
  };

  const financeItemVariants = ['finance-lift', 'finance-left', 'finance-right', 'finance-pop'];
  const opsItemVariants = ['ops-left', 'ops-right', 'ops-pop', 'ops-rise'];

  const resolveVariant = (el) => {
    if (el.matches('.top-nav')) return 'nav-drop';
    if (el.matches('.sidebar')) return 'sidebar-slide';
    if (el.matches('.card-weather')) return 'weather-float';
    if (el.matches('.worklist-item')) return 'worklist-slide';
    if (el.matches('.reminder-item')) return 'reminder-fade';
    if (el.matches('.event-item, .forecast-item')) return 'micro-fade';

    if (el.classList.contains('app-item') && el.closest('.section-finance-primary')) {
      const financeItems = Array.from(el.parentElement?.querySelectorAll('.app-item') || []);
      const index = Math.max(financeItems.indexOf(el), 0);
      return financeItemVariants[index % financeItemVariants.length];
    }

    if (el.classList.contains('app-item') && el.closest('.section-operations')) {
      const opsItems = Array.from(el.parentElement?.querySelectorAll('.app-item') || []);
      const index = Math.max(opsItems.indexOf(el), 0);
      return opsItemVariants[index % opsItemVariants.length];
    }

    if (el.closest('.section-finance-primary')) return 'finance-section';
    if (el.closest('.section-operations')) return 'ops-section';
    if (el.closest('.section-analytics')) return 'analytics-section';
    if (el.closest('.section-people')) return 'people-section';
    if (el.closest('.section-utilities')) return 'utilities-section';

    return 'soft-up';
  };

  const groups = new Map();
  targets.forEach((el) => {
    el.dataset.aosBound = '1';
    const group = el.closest('.row, .app-grid, .weather-forecast, .reminder-list, .sidebar, .top-nav') || document.body;
    const currentIndex = groups.get(group) || 0;
    const variant = resolveVariant(el);
    const profile = animationProfiles[variant] || animationProfiles['soft-up'];

    el.style.setProperty('--aos-delay', `${Math.min(currentIndex * 60, 420)}ms`);
    el.style.setProperty('--aos-x', profile.x);
    el.style.setProperty('--aos-y', profile.y);
    el.style.setProperty('--aos-scale', profile.scale);
    el.style.setProperty('--aos-rotate', profile.rotate);
    el.style.setProperty('--aos-duration', profile.duration);
    el.dataset.aosVariant = variant;

    groups.set(group, currentIndex + 1);
    el.classList.add('aos-enter');
  });

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    targets.forEach((el) => el.classList.add('aos-visible'));
    return;
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('aos-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach((el) => observer.observe(el));
}
