// Local Storage key for saving student tasks
const STORAGE_KEY = "student_task_manager_tasks";

// Application state
let tasks = [];
let pendingDeleteId = null;
let formMessageTimer = null;
let actionMessageTimer = null;

// DOM Elements
const currentDateEl = document.getElementById("current-date");
const footerYearEl = document.getElementById("footer-year");

const statTotalEl = document.getElementById("stat-total");
const statCompletedEl = document.getElementById("stat-completed");
const statPendingEl = document.getElementById("stat-pending");
const statTodayEl = document.getElementById("stat-today");

const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const subjectInput = document.getElementById("task-subject");
const descriptionInput = document.getElementById("task-description");
const dueDateInput = document.getElementById("task-due-date");
const priorityInput = document.getElementById("task-priority");
const categoryInput = document.getElementById("task-category");
const formMessageEl = document.getElementById("form-message");

const actionMessageEl = document.getElementById("task-action-message");
const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");
const priorityFilter = document.getElementById("priority-filter");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort-due-date");
const taskListEl = document.getElementById("task-list");

// Edit Modal Elements
const editModal = document.getElementById("edit-modal");
const editTaskForm = document.getElementById("edit-task-form");
const editTaskIdInput = document.getElementById("edit-task-id");
const editTitleInput = document.getElementById("edit-task-title");
const editSubjectInput = document.getElementById("edit-task-subject");
const editDescriptionInput = document.getElementById("edit-task-description");
const editDueDateInput = document.getElementById("edit-task-due-date");
const editPriorityInput = document.getElementById("edit-task-priority");
const editCategoryInput = document.getElementById("edit-task-category");
const editFormMessageEl = document.getElementById("edit-form-message");
const closeEditModalBtn = document.getElementById("close-edit-modal");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

// Delete Modal Elements
const deleteModal = document.getElementById("delete-modal");
const deleteConfirmText = document.getElementById("delete-confirm-text");
const closeDeleteModalBtn = document.getElementById("close-delete-modal");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

/**
 * Initialize the application once the DOM is ready.
 */
function initApp() {
  displayTodayDate();
  tasks = loadTasksFromStorage();
  updateDashboardStats();
  renderTasks();
  attachEventListeners();
}

/**
 * Return today's date formatted as YYYY-MM-DD in local time.
 */
function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Display today's full date in the Welcome section and year in footer.
 */
function displayTodayDate() {
  const now = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  };
  currentDateEl.textContent = now.toLocaleDateString("en-US", options);
  footerYearEl.textContent = now.getFullYear();
}

/**
 * Load saved tasks from Local Storage safely.
 */
function loadTasksFromStorage() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (!savedData) {
      return [];
    }
    const parsed = JSON.parse(savedData);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to load tasks from Local Storage:", error);
    return [];
  }
}

/**
 * Save the current tasks array to Local Storage.
 */
function saveTasksToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Failed to save tasks to Local Storage:", error);
    showMessage(actionMessageEl, "Unable to save tasks to browser storage.", "error");
  }
}

/**
 * Display a temporary feedback message (success or error) inside a target banner.
 */
function showMessage(element, message, type) {
  element.textContent = message;
  element.className = `message-box ${type}`;
  element.hidden = false;

  if (element === formMessageEl) {
    clearTimeout(formMessageTimer);
    formMessageTimer = setTimeout(() => {
      element.hidden = true;
    }, 4000);
  } else if (element === actionMessageEl) {
    clearTimeout(actionMessageTimer);
    actionMessageTimer = setTimeout(() => {
      element.hidden = true;
    }, 4000);
  }
}

/**
 * Generate a simple unique ID for each new task.
 */
function createTaskId() {
  return `task_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

/**
 * Validate task form fields and return an error string if invalid, or null if valid.
 */
function validateTaskInput(title) {
  if (!title || title.trim() === "") {
    return "Please enter a Task Title before saving.";
  }
  return null;
}

/**
 * Handle adding a new task when the form is submitted.
 */
function handleAddTask(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const validationError = validateTaskInput(title);

  if (validationError) {
    showMessage(formMessageEl, validationError, "error");
    titleInput.focus();
    return;
  }

  const newTask = {
    id: createTaskId(),
    title: title,
    subject: subjectInput.value.trim(),
    description: descriptionInput.value.trim(),
    dueDate: dueDateInput.value,
    priority: priorityInput.value,
    category: categoryInput.value,
    status: "Pending",
    createdAt: Date.now()
  };

  tasks.unshift(newTask);
  saveTasksToStorage();
  updateDashboardStats();
  renderTasks();

  // Clear form inputs and reset defaults
  taskForm.reset();
  priorityInput.value = "Medium";
  categoryInput.value = "Assignment";

  showMessage(formMessageEl, "Task added successfully!", "success");
}

/**
 * Toggle task status between Pending and Completed.
 */
function toggleTaskStatus(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    return;
  }

  task.status = task.status === "Completed" ? "Pending" : "Completed";
  saveTasksToStorage();
  updateDashboardStats();
  renderTasks();

  const statusText = task.status === "Completed" ? "marked as completed" : "moved back to pending";
  showMessage(actionMessageEl, `"${task.title}" ${statusText}.`, "success");
}

/**
 * Open the Edit Task modal and populate fields with existing task values.
 */
function openEditModal(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    return;
  }

  editTaskIdInput.value = task.id;
  editTitleInput.value = task.title;
  editSubjectInput.value = task.subject;
  editDescriptionInput.value = task.description;
  editDueDateInput.value = task.dueDate;
  editPriorityInput.value = task.priority;
  editCategoryInput.value = task.category;
  editFormMessageEl.hidden = true;

  editModal.hidden = false;
  editTitleInput.focus();
}

/**
 * Close the Edit Task modal.
 */
function closeEditModal() {
  editModal.hidden = true;
  editFormMessageEl.hidden = true;
}

/**
 * Save updated task details from the Edit modal.
 */
function handleEditTaskSubmit(event) {
  event.preventDefault();

  const taskId = editTaskIdInput.value;
  const updatedTitle = editTitleInput.value.trim();
  const validationError = validateTaskInput(updatedTitle);

  if (validationError) {
    showMessage(editFormMessageEl, validationError, "error");
    editTitleInput.focus();
    return;
  }

  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    closeEditModal();
    return;
  }

  task.title = updatedTitle;
  task.subject = editSubjectInput.value.trim();
  task.description = editDescriptionInput.value.trim();
  task.dueDate = editDueDateInput.value;
  task.priority = editPriorityInput.value;
  task.category = editCategoryInput.value;

  saveTasksToStorage();
  updateDashboardStats();
  renderTasks();
  closeEditModal();

  showMessage(actionMessageEl, `Updated "${task.title}" successfully.`, "success");
}

/**
 * Open the Delete Confirmation modal for a chosen task.
 */
function openDeleteModal(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    return;
  }

  pendingDeleteId = taskId;
  deleteConfirmText.textContent = `Are you sure you want to delete "${task.title}"?`;
  deleteModal.hidden = false;
  confirmDeleteBtn.focus();
}

/**
 * Close the Delete Confirmation modal.
 */
function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.hidden = true;
}

/**
 * Confirm and delete the selected task.
 */
function confirmDeleteTask() {
  if (!pendingDeleteId) {
    closeDeleteModal();
    return;
  }

  const taskToDelete = tasks.find((item) => item.id === pendingDeleteId);
  tasks = tasks.filter((item) => item.id !== pendingDeleteId);

  saveTasksToStorage();
  updateDashboardStats();
  renderTasks();
  closeDeleteModal();

  if (taskToDelete) {
    showMessage(actionMessageEl, `Deleted "${taskToDelete.title}".`, "success");
  }
}

/**
 * Check whether a task is overdue (pending and due date strictly before today).
 */
function isTaskOverdue(task) {
  if (!task.dueDate || task.status === "Completed") {
    return false;
  }
  return task.dueDate < getTodayISO();
}

/**
 * Format a YYYY-MM-DD date string into a readable local date.
 */
function formatDueDate(dateString) {
  if (!dateString) {
    return "No due date";
  }
  const [year, month, day] = dateString.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

/**
 * Calculate and update all four dashboard statistic cards.
 */
function updateDashboardStats() {
  const todayISO = getTodayISO();

  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.status === "Completed").length;
  const pendingCount = tasks.filter((task) => task.status === "Pending").length;
  const todayCount = tasks.filter((task) => task.dueDate === todayISO).length;

  statTotalEl.textContent = totalCount;
  statCompletedEl.textContent = completedCount;
  statPendingEl.textContent = pendingCount;
  statTodayEl.textContent = todayCount;
}

/**
 * Return tasks filtered by search text, status, priority, category, and sorted by due date.
 */
function getFilteredAndSortedTasks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;
  const selectedPriority = priorityFilter.value;
  const selectedCategory = categoryFilter.value;
  const sortOrder = sortSelect.value;

  const filtered = tasks.filter((task) => {
    const matchesSearch =
      searchTerm === "" ||
      (task.title || "").toLowerCase().includes(searchTerm) ||
      (task.subject || "").toLowerCase().includes(searchTerm);

    const matchesStatus =
      selectedStatus === "all" || task.status === selectedStatus;

    const matchesPriority =
      selectedPriority === "all" || task.priority === selectedPriority;

    const matchesCategory =
      selectedCategory === "all" || task.category === selectedCategory;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  if (sortOrder === "asc" || sortOrder === "desc") {
    filtered.sort((a, b) => {
      // Keep tasks without a due date at the bottom when sorting by due date
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      if (sortOrder === "asc") {
        return a.dueDate.localeCompare(b.dueDate);
      }
      return b.dueDate.localeCompare(a.dueDate);
    });
  }

  return filtered;
}

/**
 * Reset all search and filter controls back to default.
 */
function resetFilters() {
  searchInput.value = "";
  statusFilter.value = "all";
  priorityFilter.value = "all";
  categoryFilter.value = "all";
  sortSelect.value = "default";
  renderTasks();
}

/**
 * Render the filtered task list into the My Tasks section.
 */
function renderTasks() {
  taskListEl.innerHTML = "";

  if (tasks.length === 0) {
    const emptyDiv = document.createElement("div");
    emptyDiv.className = "empty-state";
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = "No tasks available. Add your first task!";
    emptyDiv.appendChild(emptyMsg);
    taskListEl.appendChild(emptyDiv);
    return;
  }

  const visibleTasks = getFilteredAndSortedTasks();

  if (visibleTasks.length === 0) {
    const noMatchDiv = document.createElement("div");
    noMatchDiv.className = "empty-state";

    const msg = document.createElement("p");
    msg.textContent = "No tasks match your current search or filter settings.";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn btn-secondary btn-sm";
    clearBtn.textContent = "Clear Filters";
    clearBtn.addEventListener("click", resetFilters);

    noMatchDiv.appendChild(msg);
    noMatchDiv.appendChild(clearBtn);
    taskListEl.appendChild(noMatchDiv);
    return;
  }

  visibleTasks.forEach((task) => {
    taskListEl.appendChild(createTaskCard(task));
  });
}

/**
 * Build a single task card DOM element safely without raw HTML injection.
 */
function createTaskCard(task) {
  const overdue = isTaskOverdue(task);
  const isCompleted = task.status === "Completed";

  const card = document.createElement("article");
  card.className = "task-card";
  if (isCompleted) {
    card.classList.add("task-completed");
  } else if (overdue) {
    card.classList.add("task-overdue");
  }

  // Top row: Title, subject, and badges
  const topRow = document.createElement("div");
  topRow.className = "task-top-row";

  const titleArea = document.createElement("div");
  titleArea.className = "task-title-area";

  const titleEl = document.createElement("h3");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;
  titleArea.appendChild(titleEl);

  const subjectEl = document.createElement("span");
  subjectEl.className = "task-subject";
  subjectEl.textContent = task.subject ? `Subject: ${task.subject}` : "Subject: General";
  titleArea.appendChild(subjectEl);

  const badgesEl = document.createElement("div");
  badgesEl.className = "task-badges";

  if (overdue) {
    const overdueBadge = document.createElement("span");
    overdueBadge.className = "badge badge-overdue";
    overdueBadge.textContent = "Overdue";
    badgesEl.appendChild(overdueBadge);
  }

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `badge badge-priority-${task.priority.toLowerCase()}`;
  priorityBadge.textContent = `${task.priority} Priority`;
  badgesEl.appendChild(priorityBadge);

  const categoryBadge = document.createElement("span");
  categoryBadge.className = "badge badge-category";
  categoryBadge.textContent = task.category;
  badgesEl.appendChild(categoryBadge);

  const statusBadge = document.createElement("span");
  statusBadge.className = isCompleted
    ? "badge badge-status-completed"
    : "badge badge-status-pending";
  statusBadge.textContent = task.status;
  badgesEl.appendChild(statusBadge);

  topRow.appendChild(titleArea);
  topRow.appendChild(badgesEl);
  card.appendChild(topRow);

  // Description (if provided)
  if (task.description) {
    const descEl = document.createElement("p");
    descEl.className = "task-description";
    descEl.textContent = task.description;
    card.appendChild(descEl);
  }

  // Bottom row: Due date and action buttons
  const bottomRow = document.createElement("div");
  bottomRow.className = "task-bottom-row";

  const dueDateEl = document.createElement("span");
  dueDateEl.className = "task-due-date";
  if (overdue) {
    dueDateEl.classList.add("overdue-date");
  }
  dueDateEl.textContent = `Due: ${formatDueDate(task.dueDate)}`;

  const actionsEl = document.createElement("div");
  actionsEl.className = "task-actions";

  const completeBtn = document.createElement("button");
  completeBtn.type = "button";
  completeBtn.className = isCompleted ? "btn btn-secondary btn-sm" : "btn btn-success btn-sm";
  completeBtn.textContent = isCompleted ? "Mark Pending" : "Complete";
  completeBtn.addEventListener("click", () => toggleTaskStatus(task.id));

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn btn-outline-edit btn-sm";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => openEditModal(task.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-danger btn-sm";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => openDeleteModal(task.id));

  actionsEl.appendChild(completeBtn);
  actionsEl.appendChild(editBtn);
  actionsEl.appendChild(deleteBtn);

  bottomRow.appendChild(dueDateEl);
  bottomRow.appendChild(actionsEl);
  card.appendChild(bottomRow);

  return card;
}

/**
 * Attach event listeners for forms, filters, search, and modals.
 */
function attachEventListeners() {
  taskForm.addEventListener("submit", handleAddTask);

  searchInput.addEventListener("input", renderTasks);
  statusFilter.addEventListener("change", renderTasks);
  priorityFilter.addEventListener("change", renderTasks);
  categoryFilter.addEventListener("change", renderTasks);
  sortSelect.addEventListener("change", renderTasks);

  // Edit modal listeners
  editTaskForm.addEventListener("submit", handleEditTaskSubmit);
  closeEditModalBtn.addEventListener("click", closeEditModal);
  cancelEditBtn.addEventListener("click", closeEditModal);
  editModal.addEventListener("click", (event) => {
    if (event.target === editModal) {
      closeEditModal();
    }
  });

  // Delete modal listeners
  confirmDeleteBtn.addEventListener("click", confirmDeleteTask);
  closeDeleteModalBtn.addEventListener("click", closeDeleteModal);
  cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  deleteModal.addEventListener("click", (event) => {
    if (event.target === deleteModal) {
      closeDeleteModal();
    }
  });

  // Close open modals with Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!editModal.hidden) closeEditModal();
      if (!deleteModal.hidden) closeDeleteModal();
    }
  });
}

// Start the app when the page finishes loading
document.addEventListener("DOMContentLoaded", initApp);
