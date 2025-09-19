const API = 'http://localhost:5000/api/todos'; // change if backend hosted elsewhere

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const countSpan = document.getElementById('count');
const clearBtn = document.getElementById('clear-completed');

let todos = [];

async function fetchTodos() {
  try {
    const res = await fetch(API);
    const todos = await res.json();
    console.log(todos);
    render();
  } catch (err) {
    console.error('Failed to fetch todos', err);
  }
}

function updateCount() {
  countSpan.textContent = `${todos.length} task${todos.length !== 1 ? 's' : ''}`;
}

function createTodoElement(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item' + (todo.completed ? ' completed' : '');
  li.dataset.id = todo._id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = todo.completed;
  checkbox.addEventListener('change', () => toggleComplete(todo._id, checkbox.checked));

  const text = document.createElement('div');
  text.className = 'text';
  text.textContent = todo.text;

  const actions = document.createElement('div');
  actions.className = 'actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'icon-btn';
  editBtn.title = 'Edit';
  editBtn.textContent = '✏️';
  editBtn.addEventListener('click', () => editTodoUI(todo, li, text));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'icon-btn';
  deleteBtn.title = 'Delete';
  deleteBtn.textContent = '🗑️';
  deleteBtn.addEventListener('click', () => deleteTodo(todo._id));

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(checkbox);
  li.appendChild(text);
  li.appendChild(actions);

  return li;
}

function render() {
  list.innerHTML = '';
  todos.forEach(t => {
    list.appendChild(createTodoElement(t));
  });
  updateCount();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const newTodo = await res.json();
    todos.unshift(newTodo);
    input.value = '';
    render();
  } catch (err) {
    console.error('Create failed', err);
  }
});

async function toggleComplete(id, completed) {
  try {
    const res = await fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed })
    });
    const updated = await res.json();
    todos = todos.map(t => t._id === id ? updated : t);
    render();
  } catch (err) {
    console.error('Toggle failed', err);
  }
}

function editTodoUI(todo, li, textEl) {
  const inputEdit = document.createElement('input');
  inputEdit.className = 'edit-input';
  inputEdit.value = todo.text;
  li.replaceChild(inputEdit, textEl);
  inputEdit.focus();

  function save() {
    const newText = inputEdit.value.trim();
    if (!newText) {
      cancel();
      return;
    }
    updateTodoText(todo._id, newText);
  }

  function cancel() {
    li.replaceChild(textEl, inputEdit);
  }

  inputEdit.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') cancel();
  });

  inputEdit.addEventListener('blur', () => {
    // small timeout so click handlers (like delete) can run first if intended
    setTimeout(() => cancel(), 150);
  });
}

async function updateTodoText(id, text) {
  try {
    const res = await fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const updated = await res.json();
    todos = todos.map(t => t._id === id ? updated : t);
    render();
  } catch (err) {
    console.error('Update failed', err);
  }
}

async function deleteTodo(id) {
  if (!confirm('Delete this task?')) return;
  try {
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    todos = todos.filter(t => t._id !== id);
    render();
  } catch (err) {
    console.error('Delete failed', err);
  }
}

clearBtn.addEventListener('click', async () => {
  const completed = todos.filter(t => t.completed);
  if (completed.length === 0) return alert('No completed tasks');
  if (!confirm(`Delete ${completed.length} completed task(s)?`)) return;
  try {
    // delete them one-by-one (simple). You can add a bulk endpoint in backend if you want.
    await Promise.all(completed.map(t => fetch(`${API}/${t._id}`, { method: 'DELETE' })));
    todos = todos.filter(t => !t.completed);
    render();
  } catch (err) {
    console.error('Clear failed', err);
  }
});

// initial load
fetchTodos();
