
// ===================================
// STUDYSYNC - JAVASCRIPT
// WITH LOCAL STORAGE
// ===================================

const STORAGE_KEY = "studysync_tasks";

// 1. NOTIFICATION
function showMessage(message) {
    const oldToast = document.querySelector(".toast");

    if (oldToast) oldToast.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2500);
}


// 2. GET INITIAL TASKS OR SAVED TASKS
function getTasks() {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (savedTasks) {
        try {
            return JSON.parse(savedTasks);
        } catch (error) {
            console.error("Could not load saved tasks:", error);
        }
    }

    return Array.from(document.querySelectorAll(".task-item")).map(task => ({
        name: task.querySelector("strong").textContent,
        detail: task.querySelector("small").textContent,
        priority: task.querySelector(".priority").textContent.trim(),
        completed: task.classList.contains("completed")
    }));
}

let tasks = getTasks();


// 3. SAVE TASKS
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


// 4. UPDATE STATISTICS
function updateTaskStats() {
    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;

    document.getElementById("completedCount").textContent = completed;
    document.getElementById("totalCount").textContent = total;

    const progress = document.getElementById("taskProgress");

    if (total === 0) {
        progress.textContent = "No tasks yet. Add a task!";
    } else if (completed === total) {
        progress.textContent = "Amazing! All tasks completed 🎉";
    } else {
        progress.textContent =
            `${total - completed} tasks remaining. Keep going!`;
    }
}


// 5. RENDER TASKS ON SCREEN
function renderTasks() {
    const taskList = document.getElementById("taskList");

    taskList.innerHTML = "";

    tasks.forEach((task, index) => {

        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        const checkButton = document.createElement("button");
        checkButton.className = "task-check";
        checkButton.type = "button";
        checkButton.setAttribute("aria-label", "Mark task complete");
        checkButton.setAttribute("aria-pressed", task.completed);

        const details = document.createElement("div");
        details.className = "task-details";

        const taskName = document.createElement("strong");
        taskName.textContent = task.name;

        const taskDetail = document.createElement("small");
        taskDetail.textContent = task.detail;

        details.appendChild(taskName);
        details.appendChild(taskDetail);

        const editButton = document.createElement("button");
        editButton.className = "edit-task-btn";
        editButton.type = "button";
        editButton.textContent = "✏️";
        editButton.setAttribute("aria-label", "Edit task");

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-task-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "🗑️";
        deleteButton.setAttribute("aria-label", "Delete task");

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority.toLowerCase();
        priority.textContent = task.priority;

        taskItem.append(
            checkButton,
            details,
            editButton,
            deleteButton,
            priority
        );

        taskList.appendChild(taskItem);


        // COMPLETE TASK
        checkButton.addEventListener("click", function () {
            tasks[index].completed = !tasks[index].completed;

            saveTasks();
            renderTasks();

            showMessage(
                tasks[index].completed
                    ? "Great job! Task completed 🎉"
                    : "Task marked as pending."
            );
        });


        // DELETE TASK
        deleteButton.addEventListener("click", function () {
            if (confirm("Are you sure you want to delete this task?")) {

                tasks.splice(index, 1);

                saveTasks();
                renderTasks();

                showMessage("Task deleted successfully!");
            }
        });


        // EDIT TASK
        editButton.addEventListener("click", function () {

            const newName = prompt("Edit task name:", task.name);

            if (newName === null || newName.trim() === "") {
                return;
            }

            const newPriority = prompt(
                "Choose priority:\n1. High\n2. Medium\n3. Low"
            );

            if (newPriority === null) return;

            const priorityOptions = {
                "1": "High",
                "2": "Medium",
                "3": "Low"
            };

            const selected = priorityOptions[newPriority.trim()];

            if (!selected) {
                alert("Please enter 1, 2, or 3.");
                return;
            }

            tasks[index].name = newName.trim();
            tasks[index].priority = selected;

            saveTasks();
            renderTasks();

            showMessage("Task updated successfully! ✨");
        });

    });

    updateTaskStats();
}


// 6. ADD NEW TASK
document.getElementById("addTaskButton").addEventListener("click", function () {

    const taskName = prompt("Enter your new task:");

    if (taskName === null || taskName.trim() === "") return;

    const choice = prompt(
        "Choose priority:\n1. High\n2. Medium\n3. Low"
    );

    if (choice === null) return;

    const priorities = {
        "1": "High",
        "2": "Medium",
        "3": "Low"
    };

    const selected = priorities[choice.trim()];

    if (!selected) {
        alert("Please enter 1, 2, or 3.");
        return;
    }

    tasks.push({
        name: taskName.trim(),
        detail: "Personal Task",
        priority: selected,
        completed: false
    });

    saveTasks();
    renderTasks();

    showMessage("New task added successfully! 💜");
});


// 7. START STUDYING
document.getElementById("startButton").addEventListener("click", function () {
    showMessage("Your study session has started! Happy learning 💜");
});


// 8. SIDEBAR NAVIGATION
document.querySelectorAll(".nav-link").forEach(function (link) {

    link.addEventListener("click", function (event) {

        event.preventDefault();

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        showMessage(link.textContent.trim() + " selected!");
    });
});


// 9. INITIALIZE DASHBOARD
renderTasks();
// ===================================
// 10. STUDY SESSION TIMER
// ===================================

let timerDuration = 25 * 60;
let timeLeft = timerDuration;
let timerInterval = null;

const timerDisplay = document.getElementById("timerDisplay");
const timerMessage = document.getElementById("timerMessage");

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// START TIMER
document.getElementById("timerStart").addEventListener("click", function () {

    if (timerInterval !== null) return;

    timerMessage.textContent = "You're doing great! Stay focused 💜";
    document.querySelector(".timer-circle").classList.add("running");

    timerInterval = setInterval(function () {

        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;

            timerMessage.textContent = "Session completed! Amazing work 🎉";
            const timerSound = new Audio(
    "https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
);

timerSound.play();
            showMessage("Your 25-minute focus session is complete!");
        }

    }, 1000);

});

// PAUSE TIMER
document.getElementById("timerPause").addEventListener("click", function () {

    clearInterval(timerInterval);
    timerInterval = null;
    document.querySelector(".timer-circle").classList.remove("running");
    const timerSound = new Audio(
    "https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
);

timerSound.play();

    timerMessage.textContent = "Timer paused. Take a little breath.";

});

// RESET TIMER
document.getElementById("timerReset").addEventListener("click", function () {

    clearInterval(timerInterval);
    timerInterval = null;
    document.querySelector(".timer-circle").classList.remove("running");

    timeLeft = timerDuration;
    updateTimerDisplay();

    timerMessage.textContent = "Timer reset. Ready to focus? 💜";

});

// INITIAL DISPLAY
updateTimerDisplay();
