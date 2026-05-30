/* ============================================================
   TaskPulse — js/app.js
   Entry point: initialisation, global tick intervals,
   date field constraints
   ============================================================ */

/**
 * Master tick — runs every second and updates whichever
 * live countdowns are currently visible.
 */
setInterval(function () {
  // Update live clock on home hero (always running)
  updateLiveClock();

  // Update task countdowns on My Tasks page
  if (currentPage === 'my-tasks') {
    tickTaskCountdowns();
  }

  // Update mini countdowns on Dashboard
  if (currentPage === 'dashboard') {
    tickMiniCountdowns();
  }
}, 1000);

/**
 * Auto-advance testimonials slider every 4.5 seconds.
 */
setInterval(function () {
  goSlide((currentSlide + 1) % TOTAL_SLIDES);
}, 4500);

/**
 * Initialise the app once the DOM is fully loaded.
 */
document.addEventListener('DOMContentLoaded', function () {

  // Run the clock immediately (no 1-second blank delay)
  updateLiveClock();

  // Set minimum date on the Add Task form to today
  var dateInput = document.getElementById('task-date');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  // Show home stats
  updateStats();

  // Update notification status badge
  updateNotifStatus();

  // Fire a daily reminder notification if permission was already granted
  // (delayed slightly so the page finishes rendering first)
  setTimeout(scheduleReminderCheck, 1500);

  console.log('TaskPulse v1.0 — Ready ✅');
});
