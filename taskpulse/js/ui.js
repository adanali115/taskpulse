/* ============================================================
   TaskPulse — js/ui.js
   Handles: navigation, toast messages, live clock,
            testimonials slider, FAQ accordion, colour picker
   ============================================================ */

/* ─── PAGE NAVIGATION ─────────────────────────────────────── */

let currentPage = 'home';

/**
 * Show a page by its ID, hide all others, update nav active states.
 * Triggers data refresh for dynamic pages.
 * @param {string} id
 */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => a.classList.remove('active'));

  const el = document.getElementById('page-' + id);
  if (el) el.classList.add('active');

  const navEl  = document.getElementById('nav-' + id);
  const mNavEl = document.getElementById('mnav-' + id);
  if (navEl)  navEl.classList.add('active');
  if (mNavEl) mNavEl.classList.add('active');

  currentPage = id;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Refresh data-dependent pages
  if (id === 'dashboard')   refreshDashboard();
  if (id === 'my-tasks')    refreshTaskList();
  if (id === 'reminders')   refreshReminders();
  if (id === 'home')        updateStats();

  return false;
}

/**
 * Toggle the mobile hamburger menu.
 */
function toggleMobile() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

/* ─── LIVE CLOCK (hero) ───────────────────────────────────── */

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function updateLiveClock() {
  const now = new Date();
  const hEl = document.getElementById('lc-h');
  const mEl = document.getElementById('lc-m');
  const sEl = document.getElementById('lc-s');
  const dEl = document.getElementById('lc-d');
  if (hEl) hEl.textContent = pad(now.getHours());
  if (mEl) mEl.textContent = pad(now.getMinutes());
  if (sEl) sEl.textContent = pad(now.getSeconds());
  if (dEl) dEl.textContent = DAY_NAMES[now.getDay()];
}

/* ─── TESTIMONIALS SLIDER ─────────────────────────────────── */

let currentSlide  = 0;
const TOTAL_SLIDES = 4;

/**
 * Jump to slide n.
 * @param {number} n
 */
function goSlide(n) {
  document.querySelectorAll('.slide').forEach((s, i) => s.classList.toggle('active', i === n));
  document.querySelectorAll('#sliderDots .dot').forEach((d, i) => d.classList.toggle('active', i === n));
  currentSlide = n;
}

/* ─── TOAST NOTIFICATIONS ─────────────────────────────────── */

/**
 * Show a temporary toast message at the bottom-right.
 * @param {string} msg
 * @param {'success'|'error'|'info'} type
 */
function showToast(msg, type) {
  type = type || 'info';
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = '<div class="toast-dot"></div><span class="toast-msg">' + msg + '</span>';
  container.appendChild(toast);

  setTimeout(function () {
    toast.style.opacity    = '0';
    toast.style.transform  = 'translateX(30px)';
    toast.style.transition = 'all 0.3s';
    setTimeout(function () { toast.remove(); }, 350);
  }, 3200);
}

/* ─── FAQ ACCORDION ───────────────────────────────────────── */

/**
 * Toggle a FAQ question open/closed.
 * @param {HTMLElement} el - the .faq-q element
 */
function toggleFaq(el) {
  const answer = el.nextElementSibling;
  const isOpen = answer.classList.contains('open');

  // Close all first
  document.querySelectorAll('.faq-a').forEach(a => a.classList.remove('open'));
  document.querySelectorAll('.faq-q').forEach(q => q.classList.remove('open'));

  // Open clicked one if it was closed
  if (!isOpen) {
    answer.classList.add('open');
    el.classList.add('open');
  }
}

/* ─── COLOUR PICKER ───────────────────────────────────────── */

let selectedColor = '#00e5ff';

/**
 * Mark a colour swatch as selected.
 * @param {HTMLElement} el - the .color-opt div
 */
function selectColor(el) {
  document.querySelectorAll('.color-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  selectedColor = el.dataset.color;
}

/* ─── CONTACT FORM HANDLER ────────────────────────────────── */

function submitContact(e) {
  e.preventDefault();
  showToast('📨 Message sent! We will get back to you shortly.', 'success');
  e.target.reset();
}

/* ─── HOME STATS COUNTER ──────────────────────────────────── */

function updateStats() {
  const tasks = getTasks();
  const now   = Date.now();

  const el = function (id, val) {
    const node = document.getElementById(id);
    if (node) node.textContent = val;
  };

  el('stat-total',   tasks.length);
  el('stat-active',  tasks.filter(t => !t.completed && t.deadline > now).length);
  el('stat-done',    tasks.filter(t => t.completed).length);
  el('stat-overdue', tasks.filter(t => !t.completed && t.deadline <= now).length);
}
