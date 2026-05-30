/* ============================================================
   TaskPulse — js/notifications.js
   Handles: browser notification permission,
            test notifications, reminders page rendering
   ============================================================ */

/**
 * Refresh the Reminders page content.
 * Called when the reminders page is shown.
 */
function refreshReminders() {
  updateNotifStatus();
  renderTaskReminders();
}

/**
 * Update the notification permission status badge and button visibility.
 */
function updateNotifStatus() {
  const statusEl = document.getElementById('notifStatus');
  const enableBtn = document.getElementById('enableNotifBtn');

  if (!('Notification' in window)) {
    if (statusEl) {
      statusEl.textContent = 'Not Supported';
      statusEl.className   = 'notif-status denied';
    }
    return;
  }

  const permission = Notification.permission;

  if (statusEl) {
    if (permission === 'granted') {
      statusEl.textContent = '✓ Granted';
      statusEl.className   = 'notif-status granted';
    } else if (permission === 'denied') {
      statusEl.textContent = '✗ Denied';
      statusEl.className   = 'notif-status denied';
    } else {
      statusEl.textContent = '⚠ Not yet enabled';
      statusEl.className   = 'notif-status default';
    }
  }

  // Hide enable button if already granted
  if (enableBtn) {
    enableBtn.style.display = (permission === 'granted') ? 'none' : 'inline-block';
  }
}

/**
 * Request browser notification permission from the user.
 */
function requestNotifPermission() {
  if (!('Notification' in window)) {
    showToast('Notifications are not supported in this browser.', 'error');
    return;
  }

  Notification.requestPermission().then(function (permission) {
    updateNotifStatus();
    if (permission === 'granted') {
      showToast('🔔 Notifications enabled! You will receive daily reminders.', 'success');
    } else {
      showToast('Notification permission was denied. You can re-enable it in browser settings.', 'error');
    }
  });
}

/**
 * Send a test browser notification to confirm it is working.
 */
function testNotification() {
  if (!('Notification' in window)) {
    showToast('Notifications are not supported in this browser.', 'error');
    return;
  }

  if (Notification.permission !== 'granted') {
    showToast('Please enable notifications first.', 'error');
    return;
  }

  const tasks = getTasks().filter(function (t) { return !t.completed; });
  var body;

  if (tasks.length > 0) {
    const next = tasks.sort(function (a, b) { return a.deadline - b.deadline; })[0];
    const cd   = getCountdown(next.deadline);
    const timeStr = cd.expired
      ? 'overdue!'
      : (cd.d + 'd ' + pad(cd.h) + 'h ' + pad(cd.m) + 'm remaining');
    body = 'You have ' + tasks.length + ' active task(s). Next: "' + next.title + '" — ' + timeStr;
  } else {
    body = 'No active tasks right now. Great job staying on top of things! 🎉';
  }

  new Notification('⏰ TaskPulse Reminder', { body: body });
  showToast('✅ Test notification sent!', 'success');
}

/**
 * Render the per-task reminder list on the Reminders page.
 */
function renderTaskReminders() {
  const el = document.getElementById('taskReminderList');
  if (!el) return;

  const tasks = getTasks()
    .filter(function (t) { return !t.completed; })
    .sort(function (a, b) { return a.deadline - b.deadline; });

  if (tasks.length === 0) {
    el.innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem">No active tasks found. Add tasks to see them here.</p>';
    return;
  }

  el.innerHTML = tasks.slice(0, 6).map(function (t) {
    const cd     = getCountdown(t.deadline);
    const isOv   = cd.expired;
    const cdStr  = isOv
      ? '⚠️ Overdue!'
      : (cd.d + 'd ' + pad(cd.h) + 'h ' + pad(cd.m) + 'm left');
    const dueStr = new Date(t.deadline).toLocaleString('en-GB', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
    });

    return (
      '<div class="notif-item">' +
        '<div class="notif-icon">⏰</div>' +
        '<div class="notif-info">' +
          '<strong>' + escHtml(t.title) + '</strong>' +
          '<small>Due: ' + dueStr + '</small>' +
        '</div>' +
        '<div class="notif-time ' + (isOv ? 'text-danger' : '') + '">' + cdStr + '</div>' +
      '</div>'
    );
  }).join('');
}

/**
 * Fire a daily reminder notification when the page loads (if permission granted).
 * This simulates the scheduled daily reminder experience.
 */
function scheduleReminderCheck() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const tasks = getTasks().filter(function (t) { return !t.completed; });
  if (tasks.length === 0) return;

  const next = tasks.sort(function (a, b) { return a.deadline - b.deadline; })[0];
  const cd   = getCountdown(next.deadline);

  if (!cd.expired) {
    const timeStr = cd.d + 'd ' + pad(cd.h) + 'h ' + pad(cd.m) + 'm remaining';
    new Notification('📋 TaskPulse — Daily Reminder', {
      body: '"' + next.title + '" — ' + timeStr + '. You have ' + tasks.length + ' total active task(s).'
    });
  }
}
