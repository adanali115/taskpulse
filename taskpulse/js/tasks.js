/* ============================================================
   TaskPulse — js/tasks.js
   Handles: adding tasks, rendering task cards,
            dashboard, filtering and sorting
   ============================================================ */

/* ─── FILTER & SORT STATE ─────────────────────────────────── */

let activeFilter = 'all';
let activeSort   = 'date-asc';

/**
 * Set the active filter and re-render the task list.
 * @param {string} f - 'all' | 'active' | 'overdue' | 'completed'
 * @param {HTMLElement} btn - the clicked filter button
 */
function setFilter(f, btn) {
  activeFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  refreshTaskList();
}

/**
 * Set the active sort and re-render.
 * @param {string} val
 */
function setSortAndRender(val) {
  activeSort = val;
  refreshTaskList();
}

/* ─── FILTERED & SORTED TASK LIST ─────────────────────────── */

/**
 * Return a filtered and sorted copy of all tasks.
 * @returns {Array}
 */
function getFilteredSorted() {
  let tasks = getTasks();
  const now = Date.now();

  if (activeFilter === 'active')    tasks = tasks.filter(t => !t.completed && t.deadline > now);
  if (activeFilter === 'overdue')   tasks = tasks.filter(t => !t.completed && t.deadline <= now);
  if (activeFilter === 'completed') tasks = tasks.filter(t => t.completed);

  const priorityOrder = { high: 0, medium: 1, low: 2 };

  if (activeSort === 'date-asc')  tasks.sort((a, b) => a.deadline - b.deadline);
  if (activeSort === 'date-desc') tasks.sort((a, b) => b.deadline - a.deadline);
  if (activeSort === 'priority')  tasks.sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3));
  if (activeSort === 'name')      tasks.sort((a, b) => a.title.localeCompare(b.title));

  return tasks;
}

/* ─── RENDER TASK LIST (My Tasks page) ────────────────────── */

function refreshTaskList() {
  const list = document.getElementById('taskList');
  if (!list) return;

  const tasks = getFilteredSorted();
  const all   = getTasks();
  const label = document.getElementById('task-count-label');
  if (label) label.textContent = all.length + ' task' + (all.length !== 1 ? 's' : '') + ' total';

  if (tasks.length === 0) {
    list.innerHTML =
      '<div class="empty-state">' +
        '<div class="empty-icon">📝</div>' +
        '<h3>No tasks found</h3>' +
        '<p>No tasks match the current filter. Try a different filter or add a new task.</p>' +
        '<button class="btn-primary btn-sm" onclick="showPage(\'add-task\')">➕ Add Task</button>' +
      '</div>';
    return;
  }

  list.innerHTML = tasks.map(renderTaskCard).join('');
}

/* ─── BUILD A SINGLE TASK CARD HTML ───────────────────────── */

/**
 * Escape HTML to prevent XSS.
 * @param {string} s
 * @returns {string}
 */
function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Build the full HTML string for a task card.
 * @param {Object} t - task object
 * @returns {string}
 */
function renderTaskCard(t) {
  const cd       = getCountdown(t.deadline);
  const isOver   = cd.expired && !t.completed;
  const isDone   = t.completed;
  const progress = getProgressPercent(t);
  const dueStr   = new Date(t.deadline).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
  const statusClass = isOver ? 'overdue' : (isDone ? 'done' : '');
  const cdClass     = cd.expired ? ' expired' : '';

  return (
    '<div class="task-card ' + statusClass + ' ' + (isDone ? 'completed' : '') + '" ' +
          'id="card-' + t.id + '" ' +
          'style="border-left: 4px solid ' + t.color + '">' +

      '<div class="task-card-top">' +
        '<div>' +
          '<div class="task-title-row">' +
            '<span class="task-color-dot" style="background:' + t.color + '"></span>' +
            '<span class="task-title ' + (isDone ? 'done-text' : '') + '">' + escHtml(t.title) + '</span>' +
            '<span class="priority-badge priority-' + t.priority + '">' + t.priority + '</span>' +
          '</div>' +
          (t.desc ? '<p class="task-desc">' + escHtml(t.desc) + '</p>' : '') +
          '<div class="task-meta">' +
            '<span class="task-date">📅 ' + dueStr + '</span>' +
            '<span class="badge-category">' + escHtml(t.category) + '</span>' +
            (isOver ? '<span class="badge-overdue">🚨 OVERDUE</span>' : '') +
            (isDone ? '<span class="badge-completed">✓ Completed</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="task-actions">' +
          (!isDone ? '<button class="icon-btn complete" title="Mark Complete" onclick="completeTask(\'' + t.id + '\')">✓</button>' : '') +
          '<button class="icon-btn delete" title="Delete Task" onclick="deleteTask(\'' + t.id + '\')">🗑</button>' +
        '</div>' +
      '</div>' +

      (!isDone ?
        '<div>' +
          '<span class="time-left-label">⏳ Time Remaining:</span>' +
          '<div class="full-countdown" id="cd-' + t.id + '">' +
            '<div class="cd-unit' + cdClass + '"><span class="cd-val">' + pad(cd.d) + '</span><span class="cd-lbl">Days</span></div>' +
            '<div class="cd-unit' + cdClass + '"><span class="cd-val">' + pad(cd.h) + '</span><span class="cd-lbl">Hours</span></div>' +
            '<div class="cd-unit' + cdClass + '"><span class="cd-val">' + pad(cd.m) + '</span><span class="cd-lbl">Mins</span></div>' +
            '<div class="cd-unit' + cdClass + '"><span class="cd-val">' + pad(cd.s) + '</span><span class="cd-lbl">Secs</span></div>' +
          '</div>' +
          '<div class="progress-bar-wrap">' +
            '<div class="progress-bar-fill" style="width:' + progress + '%"></div>' +
          '</div>' +
        '</div>'
      : '') +

    '</div>'
  );
}

/* ─── TASK ACTIONS ────────────────────────────────────────── */

/**
 * Mark a task as completed.
 * @param {string} id
 */
function completeTask(id) {
  const tasks = getTasks();
  const idx   = tasks.findIndex(t => t.id === id);
  if (idx >= 0) {
    tasks[idx].completed = true;
    saveTasks(tasks);
    showToast('🏆 Task marked as complete!', 'success');
    refreshTaskList();
    updateStats();
  }
}

/**
 * Permanently delete a task.
 * @param {string} id
 */
function deleteTask(id) {
  const tasks = getTasks().filter(t => t.id !== id);
  saveTasks(tasks);
  showToast('🗑️ Task deleted.', 'info');
  refreshTaskList();
  updateStats();
}

/* ─── ADD TASK FORM SUBMISSION ────────────────────────────── */

function submitTask(e) {
  e.preventDefault();

  const title    = document.getElementById('task-title').value.trim();
  const desc     = document.getElementById('task-desc').value.trim();
  const date     = document.getElementById('task-date').value;
  const time     = document.getElementById('task-time').value;
  const priority = document.getElementById('task-priority').value;
  const category = document.getElementById('task-category').value;

  if (!title || !date || !time || !priority) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }

  const deadline = new Date(date + 'T' + time);
  if (deadline <= new Date()) {
    showToast('Deadline must be in the future!', 'error');
    return;
  }

  const task = {
    id:        generateId(),
    title:     title,
    desc:      desc,
    date:      date,
    time:      time,
    priority:  priority,
    category:  category,
    color:     selectedColor,
    deadline:  deadline.getTime(),
    created:   Date.now(),
    completed: false
  };

  const tasks = getTasks();
  tasks.push(task);
  saveTasks(tasks);

  showToast('✅ Task saved! Countdown started.', 'success');

  // Reset form
  document.getElementById('taskForm').reset();
  document.querySelectorAll('.color-opt').forEach(o => o.classList.remove('selected'));
  document.querySelector('.color-opt').classList.add('selected');
  selectedColor = '#00e5ff';

  // Navigate to My Tasks after short delay
  setTimeout(function () { showPage('my-tasks'); }, 1200);
}

/* ─── DASHBOARD ───────────────────────────────────────────── */

function refreshDashboard() {
  const tasks = getTasks();
  const now   = Date.now();
  const total     = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const overdue   = tasks.filter(t => !t.completed && t.deadline <= now).length;
  const active    = tasks.filter(t => !t.completed && t.deadline > now).length;

  var set = function (id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set('dash-total',   total);
  set('dash-active',  active);
  set('dash-overdue', overdue);
  set('dash-done',    completed);

  var dateEl = document.getElementById('dash-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-GB', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  // Render upcoming (non-completed) tasks sorted by deadline
  const upcoming = tasks
    .filter(t => !t.completed)
    .sort((a, b) => a.deadline - b.deadline)
    .slice(0, 6);

  const ul = document.getElementById('upcomingList');
  if (!ul) return;

  if (upcoming.length === 0) {
    ul.innerHTML =
      '<div class="empty-state">' +
        '<div class="empty-icon">📭</div>' +
        '<h3>No active tasks</h3>' +
        '<p>All tasks completed or none added yet.</p>' +
        '<button class="btn-primary btn-sm" onclick="showPage(\'add-task\')">Add a Task</button>' +
      '</div>';
    return;
  }

  ul.innerHTML = upcoming.map(function (t) {
    const cd     = getCountdown(t.deadline);
    const isOv   = cd.expired;
    const cdCls  = isOv ? ' expired' : '';
    const dueStr = new Date(t.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    return (
      '<div class="upcoming-item">' +
        '<div class="task-color-dot" style="background:' + t.color + '"></div>' +
        '<div class="task-info">' +
          '<h4>' + escHtml(t.title) + '</h4>' +
          '<small>📅 ' + dueStr + ' · ' + escHtml(t.category) + '</small>' +
        '</div>' +
        '<div class="mini-countdown" id="mini-cd-' + t.id + '">' +
          '<div class="mini-unit' + cdCls + '"><span class="val">' + pad(cd.d) + '</span><span class="lbl">d</span></div>' +
          '<div class="mini-unit' + cdCls + '"><span class="val">' + pad(cd.h) + '</span><span class="lbl">h</span></div>' +
          '<div class="mini-unit' + cdCls + '"><span class="val">' + pad(cd.m) + '</span><span class="lbl">m</span></div>' +
          '<div class="mini-unit' + cdCls + '"><span class="val">' + pad(cd.s) + '</span><span class="lbl">s</span></div>' +
        '</div>' +
        '<span class="priority-badge priority-' + t.priority + '">' + t.priority + '</span>' +
      '</div>'
    );
  }).join('');
}
