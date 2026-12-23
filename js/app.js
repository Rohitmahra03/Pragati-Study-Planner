
let selectedDate = getToday();
let selectedDay = new Date(selectedDate + "T00:00:00").getDay();

const dateInput = document.getElementById("date");

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

if (dateInput) {
  dateInput.value = selectedDate;
}

function createElement(tag, className, textContent) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (textContent !== undefined) element.textContent = textContent;
  return element;
}

// लाइव घड़ी और तारीख
// लाइव घड़ी और तारीख
function updateClock() {
  const now = new Date();

  const timeParts = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).formatToParts(now);

  const getPart = type =>
    timeParts.find(part => part.type === type)?.value || "";

  const clock = document.getElementById("liveClock");
  const date = document.getElementById("liveDate");

  if (clock) {
    clock.textContent =
      `${getPart("hour")}:${getPart("minute")}:${getPart("second")}`;
  }

  if (date) {
    date.textContent = now.toLocaleDateString("hi-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }
}

updateClock();
setInterval(updateClock, 1000);

// सप्ताह के दिन दिखाना
function renderDays() {
  const container = document.getElementById("dayButtons");
  container.innerHTML = "";

  days.forEach((day, index) => {
    const button = createElement("button", "day-button", day);

    if (index === selectedDay) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      selectedDay = index;
      renderAll();
    });

    container.appendChild(button);
  });
}

// चुने हुए दिन का टाइम टेबल और टॉपिक्स
function renderSchedule() {
  const container = document.getElementById("schedule");
  container.innerHTML = "";

  document.getElementById("dayTitle").textContent =
    days[selectedDay] + " का टाइम टेबल";

  const selectedTimetable = timetable[selectedDay] || [];

  selectedTimetable.forEach(item => {
    const row = createElement("div", "task");
    const time = createElement("strong", "", item[0]);
    const work = createElement("span", "", item[1]);

    row.append(time, work);
    container.appendChild(row);
  });

  const heading = createElement(
    "h3",
    "",
    days[selectedDay] + " के टॉपिक्स"
  );

  container.appendChild(heading);

  const dayTopics = topicPlan[selectedDay] || {};

  subjects.forEach(subject => {
    const row = createElement("div", "task");
    const name = createElement("strong", "", subject);

    const topic = createElement(
      "span",
      "",
      dayTopics[subject] || "इस दिन का टॉपिक तय नहीं है"
    );

    row.append(name, topic);
    container.appendChild(row);
  });
}

// आज के काम दिखाना
function renderTasks() {
  const container = document.getElementById("tasks");
  container.innerHTML = "";

  subjects.forEach(subject => {
    const heading = createElement("h3", "", subject);
    container.appendChild(heading);

    studyTasks[subject].forEach((task, index) => {
      const row = createElement("div", "task");
      const label = createElement("label");
      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";
      checkbox.checked = getTaskProgress(
        selectedDate,
        subject,
        index
      );

      checkbox.addEventListener("change", () => {
        saveTaskProgress(
          selectedDate,
          subject,
          index,
          checkbox.checked
        );

        renderProgress();
      });

      label.append(checkbox, document.createTextNode(" " + task));
      row.appendChild(label);
      container.appendChild(row);
    });
  });
}

// कुल और विषयवार प्रोग्रेस
function renderProgress() {
  let total = 0;
  let completed = 0;

  const container = document.getElementById("subjectProgress");
  container.innerHTML = "";

  subjects.forEach(subject => {
    const tasks = studyTasks[subject];

    const done = tasks.filter((task, index) =>
      getTaskProgress(selectedDate, subject, index)
    ).length;

    total += tasks.length;
    completed += done;

    const percentage = Math.round(done / tasks.length * 100);

    const heading = createElement(
      "p",
      "",
      `${subject}: ${done}/${tasks.length} (${percentage}%)`
    );

    container.appendChild(heading);
  });

  const overall = total
    ? Math.round(completed / total * 100)
    : 0;

  document.getElementById("progressText").textContent =
    `${overall}% पूरा हुआ (${completed}/${total} काम)`;

  document.getElementById("progressBar").style.width =
    overall + "%";
}

// टेस्ट के अंक
function renderScores() {
  const container = document.getElementById("scores");
  container.innerHTML = "";

  const scores = getTestScores(selectedDate);

  subjects.forEach(subject => {
    const row = createElement("div", "task");
    const label = createElement("strong", "", subject);

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "100";
    input.placeholder = "अंक / 100";
    input.value = scores[subject] ?? "";

    input.addEventListener("change", () => {
      const value = input.value;

      if (value === "") {
        const updatedScores = getTestScores(selectedDate);
        delete updatedScores[subject];

        const allScores = getSavedData("pragatiScores");
        allScores[selectedDate] = updatedScores;

        saveData("pragatiScores", allScores);
        return;
      }

      const score = Number(value);

      if (!Number.isFinite(score) || score < 0 || score > 100) {
        alert("कृपया 0 से 100 के बीच अंक डालें।");
        input.value = scores[subject] ?? "";
        return;
      }

      saveTestScore(selectedDate, subject, score);
    });

    row.append(label, input);
    container.appendChild(row);
  });
}

// अध्यायों की प्रोग्रेस दिखाना
const expandedChapters = {};


// अध्याय और उनके टॉपिक्स दिखाना
function renderChapters() {
  const container = document.getElementById("chapterProgress");
  container.innerHTML = "";

  const savedTopics = getSavedData("pragatiTopics");
  const savedChapters = {};

  subjects.forEach(subject => {
    savedChapters[subject] = {};

    const heading = createElement("h3", "", subject);
    container.appendChild(heading);

    const chapters = chapterPlan[subject] || [];

    chapters.forEach((chapter, index) => {
      const topics = chapterTopics[subject]?.[index] || [];

      // सभी टॉपिक्स पूरे हैं या नहीं
      const completedTopics = topics.filter(
        (topic, topicIndex) =>
          Boolean(savedTopics[subject]?.[index]?.[topicIndex])
      ).length;

      const allTopicsCompleted =
        topics.length > 0 && completedTopics === topics.length;

      // अध्याय का टिक अपने-आप तय होगा
      savedChapters[subject][index] = allTopicsCompleted;

      const isExpanded = Boolean(
        expandedChapters[subject + "_" + index]
      );

      const row = createElement("div", "task");
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.justifyContent = "space-between";
      row.style.gap = "10px";

      const label = createElement("label");
      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";
      checkbox.checked = allTopicsCompleted;
      checkbox.disabled = true;

      label.append(
        checkbox,
        document.createTextNode(" " + chapter)
      );

      const toggleButton = createElement(
        "button",
        "chapter-toggle",
        isExpanded ? "▲" : "▼"
      );

      toggleButton.type = "button";
      toggleButton.style.minWidth = "40px";

      toggleButton.addEventListener("click", () => {
        expandedChapters[subject + "_" + index] = !isExpanded;
        renderChapters();
      });

      row.append(label, toggleButton);
      container.appendChild(row);

      // टॉपिक्स दिखाना
      if (isExpanded) {
        const topicContainer = createElement("div", "topic-list");
        topicContainer.style.marginLeft = "20px";
        topicContainer.style.padding = "10px";
        topicContainer.style.borderLeft = "3px solid #3498db";

        topics.forEach((topic, topicIndex) => {
          const topicRow = createElement("div", "task");
          const topicLabel = createElement("label");
          const topicCheckbox = document.createElement("input");

          topicCheckbox.type = "checkbox";
          topicCheckbox.checked = Boolean(
            savedTopics[subject]?.[index]?.[topicIndex]
          );

          topicCheckbox.addEventListener("change", () => {
            if (!savedTopics[subject]) {
              savedTopics[subject] = {};
            }

            if (!savedTopics[subject][index]) {
              savedTopics[subject][index] = {};
            }

            savedTopics[subject][index][topicIndex] =
              topicCheckbox.checked;

            saveData("pragatiTopics", savedTopics);
if (typeof invalidateSmartRoutine === "function") {
  invalidateSmartRoutine();
}
            renderChapters();
            renderProgressGraph();
          });

          topicLabel.append(
            topicCheckbox,
            document.createTextNode(" " + topic)
          );

          topicRow.appendChild(topicLabel);
          topicContainer.appendChild(topicRow);
        });

        const topicProgress = createElement(
          "p",
          "",
          `टॉपिक पूरे: ${completedTopics}/${topics.length}`
        );

        topicContainer.appendChild(topicProgress);
        container.appendChild(topicContainer);
      }
    });

    // अध्याय की प्रोग्रेस
    const completed = chapters.filter(
      (chapter, index) => savedChapters[subject][index]
    ).length;

    const percentage = chapters.length
      ? Math.round(completed / chapters.length * 100)
      : 0;

    const progressText = createElement(
      "p",
      "",
      `पूरे हुए अध्याय: ${completed}/${chapters.length} (${percentage}%)`
    );

    container.appendChild(progressText);
  });

  // अध्यायों की प्रोग्रेस सेव करना
  saveData("pragatiChapters", savedChapters);
}




function renderProgressGraph() {
  const container = document.getElementById("progressGraph");
  container.innerHTML = "";

  const savedChapters = getSavedData("pragatiChapters");

  subjects.forEach(subject => {
    const chapters = chapterPlan[subject] || [];

    const completed = chapters.filter(
      (chapter, index) => savedChapters[subject]?.[index]
    ).length;

    const percentage = chapters.length
      ? Math.round(completed / chapters.length * 100)
      : 0;

    const title = createElement(
      "p",
      "",
      `${subject} - ${percentage}%`
    );

    const track = createElement("div", "progress-track");
    const fill = createElement("div", "progress-fill");

    fill.style.width = percentage + "%";

    track.appendChild(fill);
    container.append(title, track);
  });
}

// सभी हिस्से अपडेट करना
function renderAll() {
  renderDays();
  renderSchedule();
  renderTasks();
  renderProgress();
  renderScores();
  renderChapters();
  renderProgressGraph();
}

// तारीख बदलने पर उसका दिन चुनना
if (dateInput) {
  dateInput.addEventListener("change", () => {
    if (!dateInput.value) return;

    selectedDate = dateInput.value;
    selectedDay = new Date(selectedDate + "T00:00:00").getDay();

    renderAll();
  });
}
// चुने हुए दिन का डेटा रीसेट करना
const resetButton = document.getElementById("resetButton");

if (resetButton) {
  resetButton.addEventListener("click", () => {
  const confirmed = confirm(
    "क्या तुम इस तारीख के सभी काम और टेस्ट अंक रीसेट करना चाहते हो?"
  );

  if (!confirmed) return;

  const tasks = getSavedData("pragatiTasks");
  const scores = getSavedData("pragatiScores");

  delete tasks[selectedDate];
  delete scores[selectedDate];

  saveData("pragatiTasks", tasks);
  saveData("pragatiScores", scores);

  renderAll();
});

// वेबसाइट शुरू करना
renderAll();
}
