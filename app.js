const addTaskForm = document.querySelector(".todo-add");
const btnCtrls = document.querySelector(".btn-ctrls");
const taskContainer = document.querySelector(".todo-task-container");
const editModal = document.querySelector('[data-edit]');
const taskCount = document.querySelector('.todo-count');
const stateModal = document.querySelector('dialog[data-state]');
// UI Controls
addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(addTaskForm);
    addtask(data.get('todo-input'));
    addTaskForm.reset();
});

btnCtrls.addEventListener('click', (e) => {
    if (!e.target.matches('[data-active]')) return;

    for (const child of btnCtrls.children) {
        if (child.dataset) {
            child.dataset.active = (child === e.target).toString();
        }
    }

    if (e.target.dataset.state) {
        taskContainer.dataset.state = e.target.dataset.state;
        return asyncRender(taskContainer.dataset.state);
    }

    taskContainer.dataset.state = 'all';
    return asyncRender(taskContainer.dataset.state);
});

taskContainer.addEventListener('click', (e) => {
    if (e.target.nodeName === "INPUT") return;
    if (e.target.nodeName === "UL") return;
    getTaskLi(e.target);
});

editModal.addEventListener('click', (e) => {
    if (!e.target.dataset) return;
    if (e.target.dataset.action === 'cancel') editModal.close();
    if (e.target.dataset.action === 'save') {
        const id = editModal.dataset.taskId
        const desc = editModal.querySelector('input').value;
        updatetask(id, { description: desc });
        editModal.close();
        modalState('updated');
    };
    if (e.target.dataset.action === 'delete') {
        deletetask(editModal.dataset.taskId);
        editModal.close();
        modalState('deleted');
    };
});

stateModal.addEventListener('click', () => {
    stateModal.close();
});

// UI Rendering
async function asyncRender(state) {
    try {
        const res = await api.getTodos();
        renderTodos([...res], state);
    } catch (err) {
        console.error(err);
    }
}

function renderTodos(tasks, state) {
    if (state != null && state !== 'all') {
        tasks = [...tasks].filter(task => task.done === (state === 'completed'));
    }

    const frag = document.createDocumentFragment();
    tasks.forEach(task => {
        frag.appendChild(createTaskElement(task))
    });

    taskContainer.replaceChildren(frag);
    changeLabel(taskContainer);
}

function changeLabel(parent) {
    let curState = parent.dataset.state;
    curState = curState.replace(curState[0], curState[0].toUpperCase());
    taskCount.textContent = `${curState} tasks: ${parent.childElementCount}`;
}

function modalState(state) {
    stateModal.firstElementChild.textContent = `Task ${state} successful!`;
    stateModal.dataset.state = state;
    stateModal.showModal();
}

// Modal Helper
function getTaskLi(target) {
    const li = target.closest('LI');
    const span = li.querySelector('span');
    const input = editModal.querySelector('input');
    editModal.dataset.taskId = li.id;
    input.value = span.textContent;
    editModal.showModal();
}

// Task Creation
function createtask(description) {
    const obj = {};
    obj.username = "darshan";
    obj.description = description;
    obj.targetDate = new Date().toLocaleDateString('en-CA');
    obj.done = false;
    return obj;
}

function createTaskElement(obj) {
    const li = document.createElement('li');
    const input = document.createElement('input');
    const span = document.createElement('span');
    const sub = document.createElement('sub');
    li.id = obj.id;
    input.type = 'checkbox';
    input.checked = obj.done;
    input.addEventListener('click', () => setComplete(input, li));
    span.textContent = obj.description
    sub.textContent = obj.targetDate;
    const meta = groupElements('task-body', input, span);
    li.appendChild(meta);
    li.appendChild(sub);
    li.dataset.done = obj.done;
    li.setAttribute('class', 'todo-task');
    return li;
}

function groupElements(_class = '', ...elements) {
    const div = document.createElement('div');
    div.setAttribute('class', _class)
    div.append(...elements);
    return div;
}


async function setComplete(input, parent) {
    try {
        const set = input.checked;
        parent.dataset.done = set;

        const task = await api.getTodoById(parent.id);
        task.done = set;
        await api.updateTodo(task);

        const res = await api.getTodos();
        renderTodos([...res], taskContainer.dataset.state);
    } catch (err) {
        console.error(err);
    }
}

// Api helper
async function addtask(desc) {
    const task = new createtask(desc);
    await api.postTodo(task);
    asyncRender(taskContainer.dataset.state);
    console.log(taskContainer.dataset.state);
}

async function deletetask(id) {
    await api.deleteTodo(id);
    asyncRender(taskContainer.dataset.state);
    changeLabel(taskContainer);
}

async function updatetask(id, obj) {
    const task = await api.getTodoById(id);
    task.description = obj.description ?? task.description;
    task.done = obj.done ?? task.done;
    await api.updateTodo(task);
    asyncRender();
}

// Fetch Api
const api = {
    APIBASEURL: "http://localhost:8080/users/darshan/todos",
    getTodos() {
        try {
            return fetch(this.APIBASEURL, { method: "GET" }).then(r => r.json());

        } catch (e) {
            console.log("Failed to fetch data");
        }
    },
    getTodoById(id) {
        try {
            return fetch(`${this.APIBASEURL}/${encodeURI(id)}`, { method: "GET" }).then(r => r.json());

        } catch (e) {
            console.log("Failed to fetch data");
        }
    },
    postTodo(obj) {
        try {
            return fetch(this.APIBASEURL, {
                method: "POST",
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(obj)
            }).then(r => r.json());

        } catch (e) {
            console.log("Failed to create data");
        }
    },
    updateTodo(obj) {
        try {
            return fetch(`${this.APIBASEURL}/${encodeURI(obj.id)}`, {
                method: "PUT",
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(obj)
            }).then(r => r.json());
        } catch (e) {
            console.log("Failed to update data");
        }
    },
    deleteTodo(id) {
        try {
            return fetch(`${this.APIBASEURL}/${encodeURI(id)}`, { method: "DELETE" });

        } catch (e) {
            console.log("Failed to delete data");
        }
    }
}

// Render Task
asyncRender()