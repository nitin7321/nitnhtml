// ============================================================
// PART 1: SELECT ELEMENTS FROM THE HTML
// ============================================================
const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const sessionCountEl = document.getElementById("sessionCount");

const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");

// ============================================================
// PART 2: TIMER STATE (variables that change while app runs)
// ============================================================
let totalSeconds = 25 * 60; // 25 minutes, converted to seconds
let timerInterval = null;   // will hold setInterval's ID so we can stop it
let sessionCount = 0;

// ============================================================
// PART 3: TIMER FUNCTIONS
// ============================================================

// Turns total seconds into "MM:SS" format for display
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  // padStart adds a leading 0 if the number is a single digit
  return String(minutes).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(totalSeconds);
}

function startTimer() {
  // prevent multiple intervals from running at once
  if (timerInterval !== null) return;

  timerInterval = setInterval(function () {
    if (totalSeconds > 0) {
      totalSeconds--;
      updateTimerDisplay();
    } else {
      // timer finished
      clearInterval(timerInterval);
      timerInterval = null;
      sessionCount++;
      sessionCountEl.textContent = sessionCount;
      alert("Session complete! Take a short break.");
      totalSeconds = 25 * 60; // reset for next session
      updateTimerDisplay();
    }
  }, 1000); // runs every 1000ms = 1 second
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  totalSeconds = 25 * 60;
  updateTimerDisplay();
}

// ============================================================
// PART 4: TIMER EVENT LISTENERS
// ============================================================
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

updateTimerDisplay(); // show 25:00 as soon as the page loads


// ============================================================
// PART 5: HABIT TRACKER STATE
// ============================================================
// Each habit is an object: { id, name, streak, doneToday }
// We load any saved habits from localStorage, or start with an empty array
let habits = JSON.parse(localStorage.getItem("habits")) || [];

// ============================================================
// PART 6: HABIT TRACKER FUNCTIONS
// ============================================================

// Saves the current habits array into the browser's localStorage
// JSON.stringify turns the array into a text string (localStorage only stores strings)
function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

// Returns an emoji based on how long the streak is
function getPlantEmoji(streak) {
  if (streak === 0) return "🌰";      // seed
  if (streak < 3) return "🌱";        // sprout
  if (streak < 7) return "🌿";        // growing
  return "🌸";                        // fully bloomed
}

// Clears the <ul> and rebuilds it from the habits array.
// This "render from data" pattern is common: never edit HTML directly,
// always change the data, then redraw the screen from that data.
function renderHabits() {
  habitList.innerHTML = ""; // clear existing list items

  habits.forEach(function (habit) {
    const li = document.createElement("li");

    li.innerHTML = `
      <div>
        <span class="habit-name">${getPlantEmoji(habit.streak)} ${habit.name}</span>
        <span class="streak-text">(${habit.streak} day streak)</span>
      </div>
      <div class="habit-buttons">
        <button class="done-btn ${habit.doneToday ? "checked" : ""}" data-id="${habit.id}">
          ${habit.doneToday ? "Done ✓" : "Mark Done"}
        </button>
        <button class="remove-btn" data-id="${habit.id}">Remove</button>
      </div>
    `;

    habitList.appendChild(li);
  });
}

function addHabit() {
  const name = habitInput.value.trim(); // trim removes extra spaces
  if (name === "") return; // don't add empty habits

  const newHabit = {
    id: Date.now(),   // Date.now() gives a unique number - simple way to make an ID
    name: name,
    streak: 0,
    doneToday: false
  };

  habits.push(newHabit);
  habitInput.value = ""; // clear the input box
  saveHabits();
  renderHabits();
}

function toggleDone(id) {
  // find the habit whose id matches, using .find()
  const habit = habits.find(function (h) {
    return h.id === id;
  });
  if (!habit) return;

  if (habit.doneToday) {
    habit.doneToday = false;
    habit.streak = habit.streak - 1;
  } else {
    habit.doneToday = true;
    habit.streak = habit.streak + 1;
  }

  saveHabits();
  renderHabits();
}

function removeHabit(id) {
  // .filter() keeps every habit EXCEPT the one we want to remove
  habits = habits.filter(function (h) {
    return h.id !== id;
  });
  saveHabits();
  renderHabits();
}

// ============================================================
// PART 7: HABIT TRACKER EVENT LISTENERS
// ============================================================
addHabitBtn.addEventListener("click", addHabit);

// Allow pressing Enter in the input box to add a habit too
habitInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") addHabit();
});

// Event delegation: ONE listener on the whole list, instead of one per button.
// We check e.target to see which button was actually clicked.
habitList.addEventListener("click", function (e) {
  if (e.target.classList.contains("done-btn")) {
    const id = Number(e.target.dataset.id);
    toggleDone(id);
  }
  if (e.target.classList.contains("remove-btn")) {
    const id = Number(e.target.dataset.id);
    removeHabit(id);
  }
});

renderHabits(); // draw whatever habits were loaded from localStorage