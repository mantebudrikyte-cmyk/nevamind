const state = {
  aura: 0,
  energy: 50,
  relationships: 0,
  tasks: [
    { id: 1, title: "Finish multimedia project", category: "educational", when: "Today", done: false },
    { id: 2, title: "Meet a friend for coffee", category: "social", when: "Tomorrow", done: false },
    { id: 3, title: "Read lecture materials", category: "educational", when: "This week", done: false }
  ],
  filter: "all",
  nextId: 4
};

const icons = { educational: "✎", social: "♡" };
const labels = { educational: "EDUCATIONAL", social: "SOCIAL" };

function showView(name) {
  document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view.id === `view-${name}`));
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.view === name));
  window.scrollTo({ top: 0, behavior: "instant" });
  if (name === "tasks") renderTasks();
  if (name === "progress") renderProgress();
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => showView(button.dataset.view));
});
document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showView(button.dataset.go));
});

function renderStats() {
  document.getElementById("aura-value").textContent = state.aura;
  document.getElementById("energy-value").textContent = state.energy;
  document.getElementById("relationship-value").textContent = state.relationships;
  document.getElementById("progress-aura").textContent = state.aura;
  document.getElementById("progress-energy").textContent = state.energy;
  document.getElementById("progress-relationship").textContent = state.relationships;
}

function taskMarkup(task, full = false) {
  const status = task.done ? "Completed" : (task.when === "Today" ? "In progress" : "Planned");
  return `<article class="task-row">
    <span class="task-symbol ${task.category}">${icons[task.category]}</span>
    <div class="task-info"><h3>${escapeHTML(task.title)}</h3><p>${labels[task.category]} · ${escapeHTML(task.when)}</p></div>
    ${full ? `<div class="task-actions"><button class="task-status ${task.done ? "done" : ""}" data-complete="${task.id}">${status}</button><button class="delete-task" data-delete="${task.id}" aria-label="Delete task">×</button></div>` : `<button class="task-status ${task.done ? "done" : ""}" data-complete="${task.id}">${status}</button>`}
  </article>`;
}

function renderDashboard() {
  const list = document.getElementById("dashboard-task-list");
  list.innerHTML = state.tasks.slice(0, 3).map(task => taskMarkup(task)).join("");
  list.querySelectorAll("[data-complete]").forEach(button => button.addEventListener("click", () => toggleTask(Number(button.dataset.complete))));
  renderStats();
}

function renderTasks() {
  const filtered = state.tasks.filter(task => {
    if (state.filter === "all") return true;
    if (state.filter === "done") return task.done;
    return task.category === state.filter;
  });
  document.getElementById("all-task-list").innerHTML = filtered.map(task => taskMarkup(task, true)).join("");
  document.getElementById("task-count").textContent = `${filtered.length} ${filtered.length === 1 ? "task" : "tasks"}`;
  document.getElementById("empty-state").hidden = filtered.length !== 0;
  document.getElementById("all-task-list").querySelectorAll("[data-complete]").forEach(button => button.addEventListener("click", () => toggleTask(Number(button.dataset.complete))));
  document.getElementById("all-task-list").querySelectorAll("[data-delete]").forEach(button => button.addEventListener("click", () => {
    state.tasks = state.tasks.filter(task => task.id !== Number(button.dataset.delete));
    renderTasks();
    renderDashboard();
  }));
}

function toggleTask(id) {
  const task = state.tasks.find(item => item.id === id);
  if (!task) return;
  task.done = !task.done;
  if (task.done) {
    if (task.category === "educational") state.aura += 10;
    else state.relationships += 10;
  } else {
    if (task.category === "educational") state.aura = Math.max(0, state.aura - 10);
    else state.relationships = Math.max(0, state.relationships - 10);
  }
  renderDashboard();
  renderTasks();
  renderProgress();
}

function renderProgress() {
  renderStats();
  const educational = state.tasks.filter(task => task.category === "educational" && task.done).length;
  const social = state.tasks.filter(task => task.category === "social" && task.done).length;
  document.getElementById("learning-completed").textContent = `${educational} completed`;
  document.getElementById("social-completed").textContent = `${social} completed`;
  const total = Math.max(1, state.tasks.length);
  document.getElementById("learning-bar").style.width = `${Math.min(100, educational / total * 100)}%`;
  document.getElementById("social-bar").style.width = `${Math.min(100, social / total * 100)}%`;
  document.getElementById("energy-bar").style.width = `${state.energy}%`;
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

document.querySelectorAll(".filter-tab").forEach(button => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll(".filter-tab").forEach(tab => tab.classList.toggle("active", tab === button));
    renderTasks();
  });
});

const modal = document.getElementById("task-modal");
function openModal() {
  modal.hidden = false;
  document.getElementById("task-name").focus();
}
function closeModal() {
  modal.hidden = true;
  document.getElementById("task-form").reset();
}
document.getElementById("add-task-button").addEventListener("click", openModal);
document.getElementById("empty-add-button").addEventListener("click", openModal);
document.getElementById("close-modal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });

document.getElementById("task-form").addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("task-name").value.trim();
  if (!title) return;
  state.tasks.push({
    id: state.nextId++,
    title,
    category: document.getElementById("task-category").value,
    when: document.getElementById("task-when").value,
    done: false
  });
  closeModal();
  state.filter = "all";
  document.querySelectorAll(".filter-tab").forEach(tab => tab.classList.toggle("active", tab.dataset.filter === "all"));
  renderTasks();
  renderDashboard();
});

document.getElementById("break-button").addEventListener("click", () => {
  const suggestions = [
    ["A little fresh air?", "Step outside for five minutes, stretch your legs, and let your mind breathe."],
    ["Time for a favourite song?", "Put on a song you love and give yourself a moment away from your tasks."],
    ["A tiny reset?", "Get a glass of water, relax your shoulders, and take three slow breaths."]
  ];
  const current = Number(document.getElementById("break-button").dataset.suggestion || 0);
  const next = suggestions[current % suggestions.length];
  document.getElementById("bobber-message-title").textContent = next[0];
  document.getElementById("bobber-message").textContent = next[1];
  document.getElementById("break-button").dataset.suggestion = current + 1;
});

document.getElementById("reset-progress").addEventListener("click", () => {
  state.aura = 0; state.relationships = 0; state.energy = 50;
  state.tasks.forEach(task => task.done = false);
  renderDashboard(); renderTasks(); renderProgress();
});

const today = new Date();
document.getElementById("today-label").textContent = today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }).toUpperCase();
const hour = today.getHours();
document.getElementById("dashboard-title").textContent = hour < 12 ? "Good morning!" : hour < 18 ? "Good afternoon!" : "Good evening!";

renderDashboard();
renderTasks();
renderProgress();
