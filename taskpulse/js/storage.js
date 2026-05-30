/* ============================================================
   TaskPulse — js/storage.js
   Handles all localStorage read/write operations
   ============================================================ */

const STORAGE_KEY = 'taskpulse_tasks';

/**
 * Retrieve all tasks from localStorage.
 * Returns an empty array if nothing is stored or JSON is invalid.
 */
function getTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    console.error('TaskPulse: Failed to parse tasks from storage.', e);
    return [];
  }
}

/**
 * Save the full tasks array to localStorage.
 * @param {Array} tasks
 */
function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('TaskPulse: Failed to save tasks to storage.', e);
  }
}

/**
 * Generate a unique ID using timestamp + random string.
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}
