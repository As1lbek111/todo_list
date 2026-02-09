const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const filterBtns = document.querySelectorAll(".filter-btn");
const totalTasksEl = document.getElementById("total-tasks");
const activeTasksEl = document.getElementById("active-tasks");
const completedTasksEl = document.getElementById("completed-tasks");
const emptyState = document.getElementById("empty-state");

// State
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let editMode = false;
let editTaskId = null;

// Initialize the app
function init() {
  renderTasks();
  updateStats();

  // Set up event listeners
  addBtn.addEventListener("click", addTask);
  taskInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") addTask();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      filterBtns.forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      currentFilter = this.getAttribute("data-filter");
      renderTasks();
    });
  });
}

// Add a new task
function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    alert("Please enter a task");
    return;
  }

  if (editMode) {
    // Update existing task
    const taskIndex = tasks.findIndex((task) => task.id === editTaskId);
    if (taskIndex !== -1) {
      tasks[taskIndex].text = text;
      editMode = false;
      editTaskId = null;
      addBtn.innerHTML = '<i class="fas fa-plus"></i> Add Task';
    }
  } else {
    // Add new task
    const task = {
      id: Date.now(),
      text: text,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    tasks.push(task);
  }

  // Clear input and save
  taskInput.value = "";
  saveTasks();
  renderTasks();
  updateStats();
}

// Delete a task
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
  updateStats();
}

// Toggle task completion status
function toggleTask(id) {
  const taskIndex = tasks.findIndex((task) => task.id === id);
  if (taskIndex !== -1) {
    tasks[taskIndex].completed = !tasks[taskIndex].completed;
    saveTasks();
    renderTasks();
    updateStats();
  }
}

// Enter edit mode for a task
function editTask(id) {
  const task = tasks.find((task) => task.id === id);
  if (task) {
    taskInput.value = task.text;
    taskInput.focus();
    editMode = true;
    editTaskId = id;
    addBtn.innerHTML = '<i class="fas fa-save"></i> Update Task';
  }
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Render tasks based on current filter
function renderTasks() {
  // Filter tasks
  let filteredTasks = [];
  if (currentFilter === "active") {
    filteredTasks = tasks.filter((task) => !task.completed);
  } else if (currentFilter === "completed") {
    filteredTasks = tasks.filter((task) => task.completed);
  } else {
    filteredTasks = tasks;
  }

  // Clear the task list
  taskList.innerHTML = "";

  // Show empty state if no tasks
  if (filteredTasks.length === 0) {
    emptyState.style.display = "block";
    taskList.appendChild(emptyState);
    return;
  }

  // Hide empty state
  emptyState.style.display = "none";

  // Render each task
  filteredTasks.forEach((task) => {
    const taskItem = document.createElement("li");
    taskItem.className = `task-item ${task.completed ? "completed" : ""}`;
    taskItem.setAttribute("data-id", task.id);

    taskItem.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? "checked" : ""}>
            <span class="task-text">${task.text}</span>
            <div class="task-actions">
                <button class="edit-btn" title="Edit task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

    // Add event listeners to the task item
    const checkbox = taskItem.querySelector(".task-checkbox");
    const editBtn = taskItem.querySelector(".edit-btn");
    const deleteBtn = taskItem.querySelector(".delete-btn");
    const taskText = taskItem.querySelector(".task-text");

    checkbox.addEventListener("change", () => toggleTask(task.id));
    editBtn.addEventListener("click", () => editTask(task.id));
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    // Double-click to edit
    taskText.addEventListener("dblclick", () => editTask(task.id));

    taskList.appendChild(taskItem);
  });
}

// Update statistics
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;

  totalTasksEl.textContent = total;
  activeTasksEl.textContent = active;
  completedTasksEl.textContent = completed;
}

// Initialize the app when the page loads
document.addEventListener("DOMContentLoaded", init);

