/* ============================================================
   TaskPulse — js/countdown.js
   Handles countdown calculations and progress percentage
   ============================================================ */

/**
 * Calculate remaining time until a deadline timestamp.
 * @param {number} deadline - Unix timestamp in milliseconds
 * @returns {{ expired: boolean, d: number, h: number, m: number, s: number }}
 */
function getCountdown(deadline) {
  const now  = Date.now();
  const diff = deadline - now;

  if (diff <= 0) {
    return { expired: true, d: 0, h: 0, m: 0, s: 0 };
  }

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000)  / 60000);
  const s = Math.floor((diff % 60000)    / 1000);

  return { expired: false, d, h, m, s };
}

/**
 * Calculate what percentage of the task's total duration has elapsed.
 * Used to drive the progress bar.
 * @param {Object} task
 * @returns {number} 0–100
 */
function getProgressPercent(task) {
  const total   = task.deadline - task.created;
  const elapsed = Date.now() - task.created;
  if (total <= 0) return 100;
  return Math.min(100, Math.round((elapsed / total) * 100));
}

/**
 * Zero-pad a number to at least 2 digits.
 * @param {number} n
 * @returns {string}
 */
function pad(n) {
  return String(n).padStart(2, '0');
}

/**
 * Live-update all visible countdown displays on "My Tasks" page.
 * Called by setInterval every second.
 */
function tickTaskCountdowns() {
  getTasks().forEach(task => {
    if (task.completed) return;

    const cdEl = document.getElementById('cd-' + task.id);
    if (!cdEl) return;

    const cd    = getCountdown(task.deadline);
    const units = cdEl.querySelectorAll('.cd-val');
    const cls   = 'cd-unit' + (cd.expired ? ' expired' : '');

    if (units.length >= 4) {
      units[0].textContent = pad(cd.d);
      units[1].textContent = pad(cd.h);
      units[2].textContent = pad(cd.m);
      units[3].textContent = pad(cd.s);
      cdEl.querySelectorAll('.cd-unit').forEach(u => { u.className = cls; });
    }

    // Update progress bar
    const card = document.getElementById('card-' + task.id);
    if (card) {
      const pbar = card.querySelector('.progress-bar-fill');
      if (pbar) pbar.style.width = getProgressPercent(task) + '%';
    }
  });
}

/**
 * Live-update mini countdowns on the Dashboard page.
 * Called by setInterval every second.
 */
function tickMiniCountdowns() {
  getTasks().filter(t => !t.completed).forEach(task => {
    const el = document.getElementById('mini-cd-' + task.id);
    if (!el) return;

    const cd   = getCountdown(task.deadline);
    const vals = el.querySelectorAll('.val');
    if (vals.length >= 4) {
      vals[0].textContent = pad(cd.d);
      vals[1].textContent = pad(cd.h);
      vals[2].textContent = pad(cd.m);
      vals[3].textContent = pad(cd.s);
      const cls = 'mini-unit' + (cd.expired ? ' expired' : '');
      el.querySelectorAll('.mini-unit').forEach(u => { u.className = cls; });
    }
  });
}
