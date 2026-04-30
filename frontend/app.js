const API_BASE = "/api/todo";

const elements = {
  form: document.getElementById("todo-form"),
  idInput: document.getElementById("todo-id"),
  titleInput: document.getElementById("title"),
  descriptionInput: document.getElementById("description"),
  formTitle: document.getElementById("form-title"),
  saveBtn: document.getElementById("save-btn"),
  cancelEditBtn: document.getElementById("cancel-edit-btn"),
  refreshBtn: document.getElementById("refresh-btn"),
  list: document.getElementById("todo-list"),
  status: document.getElementById("status"),
};

function setStatus(message, type = "") {
  elements.status.textContent = message || "";
  elements.status.className = `status${type ? " " + type : ""}`;
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
}

function setEditMode(todo) {
  elements.idInput.value = todo._id;
  elements.titleInput.value = todo.title || "";
  elements.descriptionInput.value = todo.description || "";
  elements.formTitle.textContent = "Edit Todo";
  elements.saveBtn.textContent = "Update";
  elements.cancelEditBtn.style.display = "inline-flex";
}

function resetForm() {
  elements.idInput.value = "";
  elements.form.reset();
  elements.formTitle.textContent = "Add Todo";
  elements.saveBtn.textContent = "Save";
  elements.cancelEditBtn.style.display = "none";
}

async function fetchTodos() {
  setStatus("Loading todos...");
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) {
      throw new Error(`Failed to fetch todos (${res.status})`);
    }
    const todos = await res.json();
    renderTodos(Array.isArray(todos) ? todos : []);
    if (!todos.length) {
      setStatus("No todos yet. Add your first one!", "success");
    } else {
      setStatus(`Loaded ${todos.length} todo(s).`, "success");
    }
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Error fetching todos", "error");
  }
}

function renderTodos(todos) {
  elements.list.innerHTML = "";
  if (!todos.length) {
    const li = document.createElement("li");
    li.className = "empty-state";
    li.innerHTML =
      '<span>Empty list</span><div>Create a todo using the form on the left.</div>';
    elements.list.appendChild(li);
    return;
  }

  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo-item";

    const main = document.createElement("div");
    main.className = "todo-main";

    const title = document.createElement("div");
    title.className = "todo-title";
    title.textContent = todo.title;

    const desc = document.createElement("div");
    desc.className = "todo-description";
    desc.textContent = todo.description;

    const meta = document.createElement("div");
    meta.className = "todo-meta";
    meta.innerHTML = `
      <span class="pill">
        <span>Created</span>
        <strong>${formatDate(todo.createdAt)}</strong>
      </span>
    `;

    main.appendChild(title);
    main.appendChild(desc);
    main.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "btn small";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => setEditMode(todo));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn small danger";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => handleDelete(todo._id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(main);
    li.appendChild(actions);

    elements.list.appendChild(li);
  });
}

async function handleSubmit(event) {
  event.preventDefault();

  const id = elements.idInput.value.trim();
  const title = elements.titleInput.value.trim();
  const description = elements.descriptionInput.value.trim();

  if (!title || !description) {
    setStatus("Please fill in both title and description.", "error");
    return;
  }

  const payload = { title, description };

  try {
    setStatus(id ? "Updating todo..." : "Creating todo...");
    const res = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
      method: id ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const message = data.message || `Request failed (${res.status})`;
      throw new Error(message);
    }

    await res.json().catch(() => null);

    resetForm();
    await fetchTodos();
    setStatus(id ? "Todo updated." : "Todo added.", "success");
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Error saving todo", "error");
  }
}

async function handleDelete(id) {
  if (!id) return;
  const confirmDelete = window.confirm("Delete this todo?");
  if (!confirmDelete) return;

  try {
    setStatus("Deleting todo...");
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const message = data.message || `Delete failed (${res.status})`;
      throw new Error(message);
    }
    await res.json().catch(() => null);
    await fetchTodos();
    setStatus("Todo deleted.", "success");
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Error deleting todo", "error");
  }
}

elements.form.addEventListener("submit", handleSubmit);
elements.cancelEditBtn.addEventListener("click", () => {
  resetForm();
  setStatus("");
});
elements.refreshBtn.addEventListener("click", () => {
  fetchTodos();
});

// initial state
resetForm();
fetchTodos();

