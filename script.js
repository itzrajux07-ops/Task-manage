// ===============================
// TASK MANAGER SCRIPT
// ===============================

// Input Elements
const taskInput =
    document.getElementById("taskInput");

const taskList =
    document.getElementById("taskList");

const emptyMessage =
    document.getElementById("emptyMessage");

const alarmSound =
    document.getElementById("alarmSound");

// ===============================
// NOTIFICATION PERMISSION
// ===============================

if ("Notification" in window) {

    if (Notification.permission !== "granted") {

        Notification.requestPermission();

    }
}

// ===============================
// PAGE LOAD
// ===============================

window.onload = () => {

    loadTasks();

    updateTaskStats();

    toggleEmptyMessage();

};

// ===============================
// ADD TASK
// ===============================

function addTask() {

    const taskText =
        taskInput.value.trim();

    const taskTime =
        document.getElementById("taskTime").value;

    // Validation
    if (taskText === "" || taskTime === "") {

        alert("Please enter task and time");

        return;
    }

    // Create Task
    createTask(taskText, false, taskTime);

    // Save Task
    saveTask(taskText, taskTime);

    // Clear Inputs
    taskInput.value = "";

    document.getElementById("taskTime").value = "";

    // Update UI
    updateTaskStats();

    toggleEmptyMessage();
}

// ===============================
// CREATE TASK
// ===============================

function createTask(
    taskText,
    completed = false,
    taskTime = ""
) {

    const li =
        document.createElement("li");

    li.setAttribute("data-time", taskTime);

    if (completed) {

        li.classList.add("completed");
    }

    li.innerHTML = `

        <div>

            <span>${taskText}</span>

            <br>

            <small>
                ⏰ ${formatDateTime(taskTime)}
            </small>

        </div>

        <div class="actions">

            <button class="complete-btn">
                ✔
            </button>

            <button class="delete-btn">
                ✖
            </button>

        </div>

    `;

    // ===========================
    // COMPLETE BUTTON
    // ===========================

    li.querySelector(".complete-btn").onclick = () => {

        li.classList.toggle("completed");

        updateLocalStorage();

        updateTaskStats();
    };

    // ===========================
    // DELETE BUTTON
    // ===========================

    li.querySelector(".delete-btn").onclick = () => {

        li.remove();

        updateLocalStorage();

        updateTaskStats();

        toggleEmptyMessage();
    };

    taskList.appendChild(li);
}

// ===============================
// SAVE TASK
// ===============================

function saveTask(task, taskTime) {

    let tasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    tasks.push({

        text: task,

        completed: false,

        time: taskTime,

        alerted: false
    });

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}

// ===============================
// LOAD TASKS
// ===============================

function loadTasks() {

    let tasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    tasks.forEach(task => {

        createTask(

            task.text,

            task.completed,

            task.time
        );

    });
}

// ===============================
// UPDATE LOCAL STORAGE
// ===============================

function updateLocalStorage() {

    const allTasks = [];

    document
        .querySelectorAll("#taskList li")
        .forEach(li => {

            allTasks.push({

                text:
                    li.querySelector("span").innerText,

                completed:
                    li.classList.contains("completed"),

                time:
                    li.getAttribute("data-time"),

                alerted: false
            });

        });

    localStorage.setItem(
        "tasks",
        JSON.stringify(allTasks)
    );
}

// ===============================
// ENTER KEY SUPPORT
// ===============================

taskInput.addEventListener(
    "keydown",
    function (e) {

        const taskTime =
            document.getElementById("taskTime").value;

        if (

            e.key === "Enter" &&

            taskInput.value !== "" &&

            taskTime !== ""

        ) {

            addTask();
        }
    }
);

// ===============================
// TASK STATS
// ===============================

function updateTaskStats() {

    const total =
        document.querySelectorAll("#taskList li").length;

    const completed =
        document.querySelectorAll(
            "#taskList .completed"
        ).length;

    const pending =
        total - completed;

    document.getElementById(
        "totalTasks"
    ).innerText = total;

    document.getElementById(
        "completedTasks"
    ).innerText = completed;

    document.getElementById(
        "pendingTasks"
    ).innerText = pending;
}

// ===============================
// EMPTY MESSAGE
// ===============================

function toggleEmptyMessage() {

    if (taskList.children.length === 0) {

        emptyMessage.style.display = "block";

    }

    else {

        emptyMessage.style.display = "none";
    }
}

// ===============================
// REMINDER CHECKER
// ===============================

setInterval(checkReminders, 1000);

function checkReminders() {

    let tasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    const now =
        new Date();

    tasks.forEach(task => {

        if (task.time && !task.alerted) {

            const taskDate =
                new Date(task.time);

            // Reminder Time Match
            if (now >= taskDate) {

                // ===================
                // BROWSER NOTIFICATION
                // ===================

                if (
                    Notification.permission === "granted"
                ) {

                    new Notification(
                        "⏰ Task Reminder",
                        {

                            body:
                                "Your task starts now: "
                                + task.text,

                            icon:
                                "https://cdn-icons-png.flaticon.com/512/1827/1827392.png"
                        }
                    );
                }

                // ===================
                // PLAY ALARM SOUND
                // ===================

                playAlarm();

                // ===================
                // POPUP MESSAGE
                // ===================

                alert(

                    "⏰ Your task starts now:\n\n"

                    + task.text
                );

                // ===================
                // STOP SOUND
                // ===================

                stopAlarm();

                // ===================
                // MARK ALERTED
                // ===================

                task.alerted = true;

                localStorage.setItem(

                    "tasks",

                    JSON.stringify(tasks)
                );
            }
        }
    });
}

// ===============================
// FORMAT DATE & TIME
// ===============================

function formatDateTime(dateTime) {

    if (!dateTime) return "";

    const date =
        new Date(dateTime);

    return date.toLocaleString();
}

// ===============================
// PLAY ALARM FUNCTION
// ===============================

function playAlarm() {

    alarmSound.currentTime = 0;

    alarmSound.loop = true;

    const playPromise =
        alarmSound.play();

    if (playPromise !== undefined) {

        playPromise
            .then(() => {

                console.log("Alarm Playing");

            })

            .catch(error => {

                console.log(error);

                alert(
                    "Alarm sound file not found"
                );

            });
    }
}

// ===============================
// STOP ALARM FUNCTION
// ===============================

function stopAlarm() {

    alarmSound.pause();

    alarmSound.currentTime = 0;
}

// ===============================
// TEST ALARM BUTTON
// ===============================

function testSound() {

    playAlarm();

    setTimeout(() => {

        stopAlarm();

    }, 3000);
}