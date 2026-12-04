// LOAD TASKS
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let editId = null;
let deleteId = null;

// SAVE
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// CREATE
function openModal() {
    editId = null;

    document.getElementById("modalTitle").innerText =
        "Add New Task";

    document.getElementById("taskForm").reset();

    document.getElementById("modal").style.display = "flex";
}

// CLOSE
function closeModal() {
    document.getElementById("modal").style.display = "none";
}

// CREATE + UPDATE
document.getElementById("taskForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        let task = {
            title: document.getElementById("title").value,
            description: document.getElementById("description").value,
            category: document.getElementById("category").value,
            date: document.getElementById("date").value,
            status: document.getElementById("status").value
        };

        if (editId === null) {

            // CREATE
            task.id = Date.now();
            tasks.push(task);

        } else {

            // UPDATE
            tasks = tasks.map(t =>
                t.id === editId ? { ...task, id: editId } : t
            );
        }

        saveTasks();
        displayTasks();
        closeModal();
    }
);

// READ
function displayTasks() {

    let list = document.getElementById("taskList");

    list.innerHTML = "";

    let search = document.getElementById("search")
        .value.toLowerCase();

    let filter = document.getElementById("filter").value;

    let filtered = tasks.filter(task => {

        let matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.description.toLowerCase().includes(search);

        let matchesStatus =
            filter === "All" || task.status === filter;

        return matchesSearch && matchesStatus;
    });

    filtered.forEach(task => {

        let card = document.createElement("div");
        card.className = "task-card";

        let category = document.createElement("span");
        category.className = "category";
        category.textContent = task.category;

        let title = document.createElement("h3");
        title.textContent = task.title;

        let description = document.createElement("p");
        description.textContent = task.description;

        let date = document.createElement("p");
        date.textContent = "📅 " + task.date;

        let status = document.createElement("p");
        status.className = "status " + task.status;
        status.textContent = task.status;

        let actions = document.createElement("div");
        actions.className = "actions";

        let editButton = document.createElement("button");
        editButton.textContent = "✏️ Edit";
        editButton.onclick = () => editTask(task.id);

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️ Delete";
        deleteButton.className = "delete";
        deleteButton.onclick = () => deleteTask(task.id);

        actions.append(editButton, deleteButton);

        card.append(
            category,
            title,
            description,
            date,
            status,
            actions
        );

        list.appendChild(card);
    });
}

// UPDATE
function editTask(id) {

    let task = tasks.find(t => t.id === id);

    if (!task) return;

    editId = id;

    document.getElementById("modalTitle").innerText =
        "Edit Task";

    document.getElementById("title").value =
        task.title;

    document.getElementById("description").value =
        task.description;

    document.getElementById("category").value =
        task.category;

    document.getElementById("date").value =
        task.date;

    document.getElementById("status").value =
        task.status;

    document.getElementById("modal").style.display = "flex";
}

// DELETE
function deleteTask(id) {
    deleteId = id;

    document.getElementById("deleteModal").style.display =
        "flex";
}

// CONFIRM DELETE
function confirmDelete() {

    tasks = tasks.filter(t => t.id !== deleteId);

    saveTasks();
    displayTasks();
    closeDeleteModal();
}

// CLOSE DELETE
function closeDeleteModal() {
    document.getElementById("deleteModal").style.display =
        "none";

    deleteId = null;
}

// SHOW TASKS
displayTasks();
