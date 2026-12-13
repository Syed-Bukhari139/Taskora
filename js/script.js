"use strict";

/* =========================================
   TASKFLOW - PERSONAL TASK MANAGER
   ========================================= */

/* 1. DOM ELEMENTS */

const taskFormSection = document.getElementById("task-form-section");
const taskForm = document.getElementById("task-form");

const openTaskFormBtn = document.getElementById("open-task-form-btn");
const closeTaskFormBtn = document.getElementById("close-task-form-btn");
const cancelTaskBtn = document.getElementById("cancel-task-btn");
const addOrUpdateTaskBtn = document.getElementById("add-or-update-task-btn");

const formHeading = document.getElementById("form-heading");

const titleInput = document.getElementById("title-input");
const dateInput = document.getElementById("date-input");
const priorityInput = document.getElementById("priority-input");
const categoryInput = document.getElementById("category-input");
const descriptionInput = document.getElementById("description-input");

const tasksContainer = document.getElementById("tasks-container");
const emptyState = document.getElementById("empty-state");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const filterButtons = document.querySelectorAll(".filter-btn");

const totalTasksElement = document.getElementById("total-tasks");
const completedTasksElement = document.getElementById("completed-tasks");
const pendingTasksElement = document.getElementById("pending-tasks");
const overdueTasksElement = document.getElementById("overdue-tasks");

const progressPercentage = document.getElementById("progress-percentage");
const progressFill = document.getElementById("progress-fill");
const progressBar = document.getElementById("progress-bar");

const currentDateElement = document.getElementById("current-date");

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");


/* 2. APPLICATION STATE */

const STORAGE_KEY = "taskflow-tasks";
const THEME_KEY = "taskflow-theme";

let taskData = loadTasks();
let currentTaskId = null;
let activeFilter = "all";


/* 3. HELPER FUNCTIONS */

// Return today's date in YYYY-MM-DD format.
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};


// Format dates for display.
const formatDate = (dateString) => {
  if (!dateString) {
    return "No due date";
  }

  const [year, month, day] = dateString.split("-");

  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};


// Create a unique task ID.
const createTaskId = () => {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `task-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};


// Convert category names into readable labels.
const formatCategory = (category) => {
  const categories = {
    personal: "Personal",
    work: "Work",
    study: "Study",
    shopping: "Shopping",
    other: "Other"
  };

  return categories[category] || "Other";
};


// Save tasks safely.
const saveTasks = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(taskData));
  } catch (error) {
    console.error("Unable to save tasks:", error);
    alert("Your tasks could not be saved. Check your browser storage.");
  }
};


/* 4. LOAD SAVED TASKS */

function loadTasks() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return [];
    }

    const parsedData = JSON.parse(savedData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData
      .filter((task) => {
        return (
          task &&
          typeof task.id === "string" &&
          typeof task.title === "string"
        );
      })
      .map((task) => ({
        id: task.id,
        title: task.title,
        date: typeof task.date === "string" ? task.date : "",
        priority: ["low", "medium", "high"].includes(task.priority)
          ? task.priority
          : "medium",
        category: ["personal", "work", "study", "shopping", "other"].includes(task.category)
          ? task.category
          : "other",
        description: typeof task.description === "string"
          ? task.description
          : "",
        completed: task.completed === true,
        createdAt: Number(task.createdAt) || Date.now()
      }));
  } catch (error) {
    console.error("Unable to load saved tasks:", error);
    return [];
  }
}


/* 5. TASK FORM */

const resetForm = () => {
  taskForm.reset();

  currentTaskId = null;

  formHeading.textContent = "Create a Task";
  addOrUpdateTaskBtn.textContent = "Add Task";
};


const openForm = () => {
  resetForm();

  taskFormSection.classList.remove("hidden");

  titleInput.focus();
};


const isFormDirty = () => {
  if (!currentTaskId) {
    return Boolean(
      titleInput.value.trim() ||
      dateInput.value ||
      descriptionInput.value.trim() ||
      priorityInput.value !== "medium" ||
      categoryInput.value !== "personal"
    );
  }

  const originalTask = taskData.find(
    (task) => task.id === currentTaskId
  );

  if (!originalTask) {
    return false;
  }

  return (
    titleInput.value !== originalTask.title ||
    dateInput.value !== originalTask.date ||
    priorityInput.value !== originalTask.priority ||
    categoryInput.value !== originalTask.category ||
    descriptionInput.value !== originalTask.description
  );
};


const closeForm = () => {
  if (isFormDirty()) {
    const discardChanges = window.confirm(
      "Discard your unsaved changes?"
    );

    if (!discardChanges) {
      return;
    }
  }

  resetForm();
  taskFormSection.classList.add("hidden");
};


/* 6. ADD OR UPDATE TASK */

const addOrUpdateTask = () => {
  const title = titleInput.value.trim();

  if (!title) {
    alert("Please enter a task title.");
    titleInput.focus();
    return;
  }

  if (title.length > 100) {
    alert("Task title cannot exceed 100 characters.");
    return;
  }

  const description = descriptionInput.value.trim();

  const taskDetails = {
    title,
    date: dateInput.value,
    priority: priorityInput.value,
    category: categoryInput.value,
    description
  };

  if (currentTaskId) {
    const taskIndex = taskData.findIndex(
      (task) => task.id === currentTaskId
    );

    if (taskIndex === -1) {
      alert("This task could not be found.");
      resetForm();
      taskFormSection.classList.add("hidden");
      return;
    }

    // Preserve the original task ID and completion status.
    taskData[taskIndex] = {
      ...taskData[taskIndex],
      ...taskDetails
    };
  } else {
    const newTask = {
      id: createTaskId(),
      ...taskDetails,
      completed: false,
      createdAt: Date.now()
    };

    taskData.unshift(newTask);
  }

  saveTasks();
  renderApp();

  resetForm();
  taskFormSection.classList.add("hidden");
};


/* 7. CREATE TASK ELEMENTS SAFELY */

const createTaskElement = (task) => {
  const taskElement = document.createElement("article");

  taskElement.className = task.completed
    ? "task completed"
    : "task";

  taskElement.dataset.id = task.id;

  // Task content
  const content = document.createElement("div");
  content.className = "task-content";

  const title = document.createElement("h3");
  title.className = "task-title";
  title.textContent = task.title;

  const description = document.createElement("p");
  description.className = "task-description";
  description.textContent = task.description;

  content.append(title);

  if (task.description) {
    content.append(description);
  }

  // Task metadata
  const metadata = document.createElement("div");
  metadata.className = "task-meta";

  const date = document.createElement("span");
  date.className = "task-date";
  date.textContent = formatDate(task.date);

  const category = document.createElement("span");
  category.className = "task-category";
  category.textContent = formatCategory(task.category);

  const priority = document.createElement("span");
  priority.className = `task-priority priority-${task.priority}`;
  priority.textContent =
    task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

  metadata.append(date, category, priority);

  // Overdue indicator
  if (
    task.date &&
    task.date < getTodayDate() &&
    !task.completed
  ) {
    const overdue = document.createElement("span");
    overdue.className = "task-priority priority-high";
    overdue.textContent = "Overdue";

    metadata.append(overdue);
  }

  content.append(metadata);

  // Action buttons
  const actions = document.createElement("div");
  actions.className = "task-actions";

  const completeButton = document.createElement("button");
  completeButton.type = "button";
  completeButton.dataset.action = "toggle";
  completeButton.textContent = task.completed ? "Undo" : "Complete";
  completeButton.setAttribute(
    "aria-label",
    task.completed ? "Mark task as pending" : "Mark task as completed"
  );

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.dataset.action = "edit";
  editButton.textContent = "Edit";
  editButton.setAttribute("aria-label", "Edit task");

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", "Delete task");

  actions.append(completeButton, editButton, deleteButton);

  taskElement.append(content, actions);

  return taskElement;
};


/* 8. SEARCH, FILTER AND SORT */

const getVisibleTasks = () => {
  const searchTerm = searchInput.value.trim().toLowerCase();

  let visibleTasks = taskData.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm) ||
      task.description.toLowerCase().includes(searchTerm) ||
      task.category.toLowerCase().includes(searchTerm);

    let matchesFilter = true;

    if (activeFilter === "pending") {
      matchesFilter = !task.completed;
    }

    if (activeFilter === "completed") {
      matchesFilter = task.completed;
    }

    if (activeFilter === "overdue") {
      matchesFilter =
        !task.completed &&
        Boolean(task.date) &&
        task.date < getTodayDate();
    }

    return matchesSearch && matchesFilter;
  });

  const sortOption = sortSelect.value;

  const priorityOrder = {
    high: 3,
    medium: 2,
    low: 1
  };

  switch (sortOption) {
    case "oldest":
      visibleTasks.sort((a, b) => a.createdAt - b.createdAt);
      break;

    case "due-date":
      visibleTasks.sort((a, b) => {
        if (!a.date) return 1;
        if (!b.date) return -1;

        return a.date.localeCompare(b.date);
      });
      break;

    case "priority":
      visibleTasks.sort(
        (a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]
      );
      break;

    case "alphabetical":
      visibleTasks.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
      break;

    default:
      visibleTasks.sort((a, b) => b.createdAt - a.createdAt);
  }

  return visibleTasks;
};


/* 9. UPDATE STATISTICS */

const updateStatistics = () => {
  const total = taskData.length;

  const completed = taskData.filter(
    (task) => task.completed
  ).length;

  const pending = total - completed;

  const overdue = taskData.filter(
    (task) =>
      !task.completed &&
      task.date &&
      task.date < getTodayDate()
  ).length;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  totalTasksElement.textContent = total;
  completedTasksElement.textContent = completed;
  pendingTasksElement.textContent = pending;
  overdueTasksElement.textContent = overdue;

  progressPercentage.textContent = `${percentage}%`;
  progressFill.style.width = `${percentage}%`;

  progressBar.setAttribute("aria-valuenow", percentage);

  document.getElementById("task-list-summary").textContent =
    `${total} ${total === 1 ? "task" : "tasks"} in your workspace`;
};


/* 10. RENDER TASKS */

const renderTasks = () => {
  tasksContainer.replaceChildren();

  const visibleTasks = getVisibleTasks();

  visibleTasks.forEach((task) => {
    const taskElement = createTaskElement(task);
    tasksContainer.append(taskElement);
  });

  emptyState.classList.toggle(
    "hidden",
    visibleTasks.length > 0
  );

  if (taskData.length === 0) {
    emptyState.querySelector("h3").textContent = "No tasks yet";

    emptyState.querySelector("p").textContent =
      "Add your first task and start organising your day.";
  } else if (visibleTasks.length === 0) {
    emptyState.querySelector("h3").textContent = "No matching tasks";

    emptyState.querySelector("p").textContent =
      "Try changing your search or filter.";
  }
};


/* 11. RENDER COMPLETE APPLICATION */

const renderApp = () => {
  updateStatistics();
  renderTasks();
};


/* 12. EDIT TASK */

const editTask = (taskId) => {
  const task = taskData.find(
    (item) => item.id === taskId
  );

  if (!task) {
    return;
  }

  currentTaskId = task.id;

  titleInput.value = task.title;
  dateInput.value = task.date;
  priorityInput.value = task.priority;
  categoryInput.value = task.category;
  descriptionInput.value = task.description;

  formHeading.textContent = "Edit Task";
  addOrUpdateTaskBtn.textContent = "Update Task";

  taskFormSection.classList.remove("hidden");

  titleInput.focus();
};


/* 13. COMPLETE OR REOPEN TASK */

const toggleTaskCompletion = (taskId) => {
  const task = taskData.find(
    (item) => item.id === taskId
  );

  if (!task) {
    return;
  }

  task.completed = !task.completed;

  saveTasks();
  renderApp();
};


/* 14. DELETE TASK */

const deleteTask = (taskId) => {
  const task = taskData.find(
    (item) => item.id === taskId
  );

  if (!task) {
    return;
  }

  const confirmDelete = window.confirm(
    `Are you sure you want to delete "${task.title}"?`
  );

  if (!confirmDelete) {
    return;
  }

  taskData = taskData.filter(
    (item) => item.id !== taskId
  );

  saveTasks();
  renderApp();
};


/* 15. TASK ACTION EVENT DELEGATION */

tasksContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  const taskElement = button.closest(".task");

  if (!taskElement) {
    return;
  }

  const taskId = taskElement.dataset.id;
  const action = button.dataset.action;

  if (action === "toggle") {
    toggleTaskCompletion(taskId);
  }

  if (action === "edit") {
    editTask(taskId);
  }

  if (action === "delete") {
    deleteTask(taskId);
  }
});


/* 16. FILTER BUTTONS */

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      filterButton.classList.remove("active");
      filterButton.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    renderTasks();
  });
});


/* 17. SEARCH AND SORTING */

searchInput.addEventListener("input", renderTasks);

sortSelect.addEventListener("change", renderTasks);


/* 18. THEME MANAGEMENT */

const applyTheme = (theme) => {
  const isDark = theme === "dark";

  document.body.classList.toggle("dark-theme", isDark);

  themeIcon.textContent = isDark ? "☀️" : "🌙";

  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
};


const loadTheme = () => {
  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch (error) {
    console.error("Unable to load theme preference:", error);
  }

  applyTheme(savedTheme);
};


themeToggle.addEventListener("click", () => {
  const newTheme = document.body.classList.contains("dark-theme")
    ? "light"
    : "dark";

  applyTheme(newTheme);

  try {
    localStorage.setItem(THEME_KEY, newTheme);
  } catch (error) {
    console.error("Unable to save theme preference:", error);
  }
});


/* 19. CURRENT DATE */

const displayCurrentDate = () => {
  const today = new Date();

  currentDateElement.textContent = today.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};


/* 20. EVENT LISTENERS */

// Open the new task form.
openTaskFormBtn.addEventListener("click", openForm);

// Close the form.
closeTaskFormBtn.addEventListener("click", closeForm);

// Cancel form changes.
cancelTaskBtn.addEventListener("click", closeForm);

// Submit task form.
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addOrUpdateTask();
});


/* 21. INITIALISE APPLICATION */

const initialiseApp = () => {
  displayCurrentDate();
  loadTheme();
  renderApp();
};

initialiseApp();
