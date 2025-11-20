// ===============================
// 1) ARRAY – MAIN TASK LIST
// ===============================

let tasks = [];
console.log("Array ready");


// ===============================
// 2) LINKED LIST – COMPLETED TASKS
// ===============================

class LLNode {
  constructor(task) {
    this.task = task;
    this.next = null;
  }
}

let completedHead = null;

function addCompletedTask(task) {
  const node = new LLNode(task);
  node.next = completedHead;
  completedHead = node;
}


// ===============================
// 3) STACK – UNDO ACTIONS
// ===============================

let undoStack = [];

function pushUndo(action) {
  undoStack.push(action);
}

function popUndo() {
  return undoStack.pop();
}


// ===============================
// 4) QUEUE – REMINDERS
// ===============================

let reminderQueue = [];

function enqueueReminder(r) {
  reminderQueue.push(r);
}

function dequeueReminder() {
  return reminderQueue.length ? reminderQueue.shift() : null;
}


// ===============================
// 5) PRIORITY QUEUE (MIN HEAP)
// ===============================

let priorityHeap = [];

function heapSwap(i, j) {
  const t = priorityHeap[i];
  priorityHeap[i] = priorityHeap[j];
  priorityHeap[j] = t;
}

function compareTasks(a, b) {
  return a.priority - b.priority;
}

function heapifyUp(idx) {
  while (idx > 0) {
    let parent = Math.floor((idx - 1) / 2);
    if (compareTasks(priorityHeap[idx], priorityHeap[parent]) < 0) {
      heapSwap(idx, parent);
      idx = parent;
    } else break;
  }
}

function heapifyDown(idx) {
  const size = priorityHeap.length;
  while (true) {
    let left = 2 * idx + 1;
    let right = 2 * idx + 2;
    let smallest = idx;

    if (left < size && compareTasks(priorityHeap[left], priorityHeap[smallest]) < 0)
      smallest = left;
    if (right < size && compareTasks(priorityHeap[right], priorityHeap[smallest]) < 0)
      smallest = right;

    if (smallest !== idx) {
      heapSwap(idx, smallest);
      idx = smallest;
    } else break;
  }
}

function addToPriorityHeap(task) {
  priorityHeap.push(task);
  heapifyUp(priorityHeap.length - 1);
}

function removeFromPriorityHeap(id) {
  const idx = priorityHeap.findIndex(t => t.id === id);
  if (idx === -1) return;

  priorityHeap[idx] = priorityHeap.pop();
  heapifyUp(idx);
  heapifyDown(idx);
}


// ===============================
// 6) HASHMAP – TASK LOOKUP
// ===============================

let taskById = {};

function addTaskToMap(task) {
  taskById[task.id] = task;
}

function removeTaskFromMap(id) {
  delete taskById[id];
}

function getTaskById(id) {
  return taskById[id] || null;
}


// ===============================
// 7) SET – UNIQUE TAGS
// ===============================

let tagSet = new Set();

function addTagsToSet(tags) {
  for (const t of tags) tagSet.add(t);
}


// ===============================
// 8) BST – ALPHABETICAL ORDER
// ===============================

class BSTNode {
  constructor(title, id) {
    this.title = title;
    this.ids = new Set([id]);
    this.left = null;
    this.right = null;
  }
}

let bstRoot = null;

function insertIntoBST(title, id) {
  bstRoot = bstInsertHelper(bstRoot, title, id);
}

function bstInsertHelper(node, title, id) {
  if (!node) return new BSTNode(title, id);

  if (title === node.title) node.ids.add(id);
  else if (title < node.title) node.left = bstInsertHelper(node.left, title, id);
  else node.right = bstInsertHelper(node.right, title, id);

  return node;
}

function getTasksAlphabetically() {
  const out = [];
  inorder(bstRoot, out);
  return out;
}

function inorder(node, out) {
  if (!node) return;
  inorder(node.left, out);
  for (const id of node.ids) out.push({ title: node.title, id });
  inorder(node.right, out);
}

function removeFromBST(title, id) {
  bstRoot = bstRemoveHelper(bstRoot, title, id);
}

function bstRemoveHelper(node, title, id) {
  if (!node) return null;

  if (title < node.title) {
    node.left = bstRemoveHelper(node.left, title, id);
  } else if (title > node.title) {
    node.right = bstRemoveHelper(node.right, title, id);
  } else {
    node.ids.delete(id);

    if (node.ids.size > 0) return node;

    if (!node.left) return node.right;
    if (!node.right) return node.left;

    let succ = node.right;
    while (succ.left) succ = succ.left;

    node.title = succ.title;
    node.ids = succ.ids;

    node.right = bstRemoveHelper(node.right, succ.title, [...succ.ids][0]);
  }
  return node;
}


// ===============================
// ADD TASK
// ===============================

function generateId() {
  return "t" + Math.random().toString(36).slice(2, 9);
}

function addTask(title, desc, priority, tags, due) {
  const task = {
    id: generateId(),
    title,
    desc,
    priority: Number(priority),
    tags,
    due,
    created: Date.now()
  };

  tasks.push(task);
  addTaskToMap(task);
  addTagsToSet(tags);
  addToPriorityHeap(task);
  insertIntoBST(task.title, task.id);

  pushUndo({ type: "add", task });

  return task;
}


// ===============================
// COMPLETE TASK
// ===============================

function completeTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return false;

  const task = tasks[idx];

  tasks.splice(idx, 1);
  removeTaskFromMap(id);
  removeFromPriorityHeap(id);
  removeFromBST(task.title, id);
  addCompletedTask(task);

  pushUndo({ type: "complete", task });
  return true;
}


// ===============================
// DELETE TASK
// ===============================

function deleteTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return false;

  const task = tasks[idx];
  tasks.splice(idx, 1);

  removeTaskFromMap(id);
  removeFromPriorityHeap(id);
  removeFromBST(task.title, id);

  pushUndo({ type: "delete", task });
  return true;
}


// ===============================
// DELETE FROM COMPLETED (Linked List)
// ===============================

function deleteCompletedTask(taskId) {
  let cur = completedHead;
  let prev = null;

  while (cur && cur.task.id !== taskId) {
    prev = cur;
    cur = cur.next;
  }

  if (!cur) return false;

  if (prev) prev.next = cur.next;
  else completedHead = cur.next;

  removeFromPriorityHeap(taskId);
  removeFromBST(cur.task.title, taskId);
  removeTaskFromMap(taskId);

  pushUndo({ type: "delete", task: cur.task });
  return true;
}


// ===============================
// UNDO
// ===============================

function undoLastAction() {
  const action = popUndo();
  if (!action) return false;

  if (action.type === "add") {
    deleteTask(action.task.id);
    undoStack.pop();
    return true;
  }

  if (action.type === "delete") {
    const t = action.task;
    tasks.push(t);
    addTaskToMap(t);
    addTagsToSet(t.tags);
    addToPriorityHeap(t);
    insertIntoBST(t.title, t.id);
    return true;
  }

  if (action.type === "complete") {
    deleteCompletedTask(action.task.id);
    const t = action.task;

    tasks.push(t);
    addTaskToMap(t);
    addTagsToSet(t.tags);
    addToPriorityHeap(t);
    insertIntoBST(t.title, t.id);
    return true;
  }

  return false;
}


// ===============================
// UI LOGIC
// ===============================

// Add task button
document.getElementById("addTaskBtn").addEventListener("click", () => {
  const title = document.getElementById("titleInput").value.trim();
  const desc = document.getElementById("descInput").value.trim();
  const priority = document.getElementById("priorityInput").value.trim();
  const tags = document.getElementById("tagsInput").value.split(",").map(t => t.trim()).filter(t => t);
  const due = document.getElementById("dueInput").value;

  if (!title) {
    alert("Title required");
    return;
  }

  addTask(title, desc, priority || 5, tags, due || null);
  renderTasks();
});

// Undo button
document.getElementById("undoBtn").addEventListener("click", () => {
  undoLastAction();
  renderTasks();
});


// ====== VIEW: PRIORITY ======
document.getElementById("viewPriorityBtn").addEventListener("click", () => {
  document.getElementById("currentViewTitle").innerText = "Priority View";
  renderPriorityView();
});

// ====== VIEW: COMPLETED ======
document.getElementById("viewCompletedBtn").addEventListener("click", () => {
  document.getElementById("currentViewTitle").innerText = "Completed Tasks";
  renderCompletedTasks();
});

// ====== VIEW: ALPHABETICAL ======
document.getElementById("viewAlphaBtn").addEventListener("click", () => {
  document.getElementById("currentViewTitle").innerText = "Alphabetical View";
  renderAlphabeticalView();
});


// ===============================
// RENDER FUNCTIONS
// ===============================

function renderTasks() {
  const container = document.getElementById("taskList");
  container.innerHTML = "";

  tasks.forEach(task => {
    const el = document.createElement("div");
    el.className = "taskItem";

    el.innerHTML = `
      <b>${task.title}</b> (priority: ${task.priority})<br>
      <button onclick="completeTask('${task.id}'); renderTasks();">Complete</button>
      <button onclick="deleteTask('${task.id}'); renderTasks();">Delete</button>
      <hr>
    `;

    container.appendChild(el);
  });
}

function renderPriorityView() {
  const container = document.getElementById("taskList");
  container.innerHTML = "";

  const sorted = [...priorityHeap].sort((a, b) => a.priority - b.priority);

  if (sorted.length === 0) {
    container.innerHTML = "<i>No tasks</i>";
    return;
  }

  sorted.forEach(task => {
    const el = document.createElement("div");
    el.className = "taskItem";

    el.innerHTML = `
      <b>${task.title}</b> (priority: ${task.priority})<br>
      <button onclick="completeTask('${task.id}'); renderPriorityView();">Complete</button>
      <button onclick="deleteTask('${task.id}'); renderPriorityView();">Delete</button>
      <hr>
    `;

    container.appendChild(el);
  });
}

function renderCompletedTasks() {
  const container = document.getElementById("taskList");
  container.innerHTML = "";

  let cur = completedHead;
  if (!cur) {
    container.innerHTML = "<i>No completed tasks</i>";
    return;
  }

  while (cur) {
    const task = cur.task;
    const el = document.createElement("div");

    el.innerHTML = `
      <b>${task.title}</b><br>
      <button onclick="deleteCompletedTask('${task.id}'); renderCompletedTasks();">Delete</button>
      <hr>
    `;

    container.appendChild(el);
    cur = cur.next;
  }
}

function renderAlphabeticalView() {
  const container = document.getElementById("taskList");
  container.innerHTML = "";

  const sorted = getTasksAlphabetically();

  if (sorted.length === 0) {
    container.innerHTML = "<i>No tasks</i>";
    return;
  }

  sorted.forEach(item => {
    const task = taskById[item.id];
    if (!task) return;

    const el = document.createElement("div");
    el.className = "taskItem";

    el.innerHTML = `
      <b>${task.title}</b> (priority: ${task.priority})<br>
      <button onclick="completeTask('${task.id}'); renderAlphabeticalView();">Complete</button>
      <button onclick="deleteTask('${task.id}'); renderAlphabeticalView();">Delete</button>
      <hr>
    `;

    container.appendChild(el);
  });
}
