// ==========================================================================
// My Daily Tasks — JavaScript Logic (Auth + Per-User Tasks in Local Storage)
// ==========================================================================

const USERS_KEY = "myDailyTasks_users_v1";
const SESSION_KEY = "myDailyTasks_session_v1";
const TASK_KEY_PREFIX = "myDailyTasks_tasks_";

// Auth DOM Elements
const authSection = document.getElementById("auth-section");
const appSection = document.getElementById("app-section");
const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginUsernameInput = document.getElementById("login-username");
const loginPasswordInput = document.getElementById("login-password");
const loginFeedback = document.getElementById("login-feedback");
const registerUsernameInput = document.getElementById("register-username");
const registerPasswordInput = document.getElementById("register-password");
const registerConfirmInput = document.getElementById("register-confirm");
const registerFeedback = document.getElementById("register-feedback");

// App DOM Elements
const currentUsernameEl = document.getElementById("current-username");
const userAvatarEl = document.getElementById("user-avatar");
const logoutBtn = document.getElementById("logout-btn");
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const totalCountEl = document.getElementById("total-count");
const completedCountEl = document.getElementById("completed-count");
const formFeedback = document.getElementById("form-feedback");

// Application State
let currentUser = null;
let tasks = [];

// ==========================================================================
// Auth Helpers
// ==========================================================================

function getUsers() {
  try {
    const saved = localStorage.getItem(USERS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not load users:", error);
    return [];
  }
}

function saveUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.error("Could not save users:", error);
  }
}

function getTaskStorageKey(username) {
  return `${TASK_KEY_PREFIX}${username.toLowerCase()}`;
}

function switchAuthTab(mode) {
  loginFeedback.textContent = "";
  registerFeedback.textContent = "";

  if (mode === "login") {
    tabLogin.classList.add("active");
    tabLogin.setAttribute("aria-selected", "true");
    tabRegister.classList.remove("active");
    tabRegister.setAttribute("aria-selected", "false");
    loginForm.hidden = false;
    registerForm.hidden = true;
    loginUsernameInput.focus();
  } else {
    tabRegister.classList.add("active");
    tabRegister.setAttribute("aria-selected", "true");
    tabLogin.classList.remove("active");
    tabLogin.setAttribute("aria-selected", "false");
    registerForm.hidden = false;
    loginForm.hidden = true;
    registerUsernameInput.focus();
  }
}

function startSession(username) {
  currentUser = username;
  localStorage.setItem(SESSION_KEY, username);

  currentUsernameEl.textContent = username;
  userAvatarEl.textContent = username.charAt(0).toUpperCase();

  authSection.hidden = true;
  appSection.hidden = false;

  loadTasks();
  renderTasks();
  taskInput.focus();
}

function endSession() {
  currentUser = null;
  tasks = [];
  localStorage.removeItem(SESSION_KEY);

  loginForm.reset();
  registerForm.reset();
  formFeedback.textContent = "";

  appSection.hidden = true;
  authSection.hidden = false;
  switchAuthTab("login");
}

// ==========================================================================
// Task Helpers
// ==========================================================================

function loadTasks() {
  if (!currentUser) {
    tasks = [];
    return;
  }
  try {
    const saved = localStorage.getItem(getTaskStorageKey(currentUser));
    tasks = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(tasks)) {
      tasks = [];
    }
  } catch (error) {
    console.error("Could not load tasks from Local Storage:", error);
    tasks = [];
  }
}

function saveTasks() {
  if (!currentUser) return;
  try {
    localStorage.setItem(getTaskStorageKey(currentUser), JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks to Local Storage:", error);
  }
}

function updateCounters() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;

  totalCountEl.textContent = String(total);
  completedCountEl.textContent = String(completed);
}

function renderTasks() {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;

    tasks.forEach((task) => {
      const listItem = document.createElement("li");
      listItem.className = task.completed ? "task-item completed" : "task-item";
      listItem.dataset.id = task.id;

      const label = document.createElement("label");
      label.className = "task-label";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task-checkbox";
      checkbox.checked = task.completed;
      checkbox.setAttribute("aria-label", `Mark "${task.text}" as completed`);
      checkbox.addEventListener("change", () => toggleTask(task.id));

      const textSpan = document.createElement("span");
      textSpan.className = "task-text";
      textSpan.textContent = task.text;

      label.appendChild(checkbox);
      label.appendChild(textSpan);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-btn";
      deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
      deleteBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
          <path d="M10 11v6"></path>
          <path d="M14 11v6"></path>
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
        </svg>
        <span>Delete</span>
      `;
      deleteBtn.addEventListener("click", () => deleteTask(task.id));

      listItem.appendChild(label);
      listItem.appendChild(deleteBtn);
      taskList.appendChild(listItem);
    });
  }

  updateCounters();
}

function addTask(text) {
  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    completed: false,
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// ==========================================================================
// Event Listeners
// ==========================================================================

tabLogin.addEventListener("click", () => switchAuthTab("login"));
tabRegister.addEventListener("click", () => switchAuthTab("register"));

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = loginUsernameInput.value.trim();
  const password = loginPasswordInput.value;

  if (!username || !password) {
    loginFeedback.textContent = "Please enter both your username and password.";
    return;
  }

  const users = getUsers();
  const matchedUser = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );

  if (!matchedUser) {
    loginFeedback.textContent = "Invalid username or password. Please try again or create an account.";
    return;
  }

  loginFeedback.textContent = "";
  startSession(matchedUser.username);
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = registerUsernameInput.value.trim();
  const password = registerPasswordInput.value;
  const confirmPassword = registerConfirmInput.value;

  if (username.length < 3) {
    registerFeedback.textContent = "Username must be at least 3 characters long.";
    registerUsernameInput.focus();
    return;
  }

  if (password.length < 4) {
    registerFeedback.textContent = "Password must be at least 4 characters long.";
    registerPasswordInput.focus();
    return;
  }

  if (password !== confirmPassword) {
    registerFeedback.textContent = "Passwords do not match.";
    registerConfirmInput.focus();
    return;
  }

  const users = getUsers();
  const alreadyExists = users.some(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (alreadyExists) {
    registerFeedback.textContent = "That username is already taken. Please choose another or Sign In.";
    registerUsernameInput.focus();
    return;
  }

  users.push({ username, password });
  saveUsers(users);

  registerFeedback.textContent = "";
  startSession(username);
});

logoutBtn.addEventListener("click", endSession);

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();

  if (!text) {
    formFeedback.textContent = "Please enter a task before clicking Add.";
    taskInput.focus();
    return;
  }

  formFeedback.textContent = "";
  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

taskInput.addEventListener("input", () => {
  if (formFeedback.textContent) {
    formFeedback.textContent = "";
  }
});

// ==========================================================================
// Initialize App
// ==========================================================================

function init() {
  const savedSession = localStorage.getItem(SESSION_KEY);
  if (savedSession) {
    const users = getUsers();
    const validUser = users.find(
      (u) => u.username.toLowerCase() === savedSession.toLowerCase()
    );
    if (validUser) {
      startSession(validUser.username);
      return;
    }
  }
  endSession();
}

init();
