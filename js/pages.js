let selectedDailyScheduleDate = getSmartToday();

const pageContent = document.getElementById("pageContent");
const currentPage = document.body.dataset.page;


const icons = {
  "Maths": "calculator",
  "Physics": "atom",
  "Chemistry": "flask-conical",
  "English": "book-open",
  "English Grammar": "file-pen-line",
  "IT Part A": "monitor",
  "IT Part B": "code"
};


const subjectColors = {
  "Maths": {
    bg: "#EDE9FE",
    color: "#7C3AED"
  },
  "Physics": {
    bg: "#CFFAFE",
    color: "#0891B2"
  },
  "Chemistry": {
    bg: "#D1FAE5",
    color: "#059669"
  },
  "English": {
    bg: "#FCE7F3",
    color: "#DB2777"
  },
  "English Grammar": {
    bg: "#FEF3C7",
    color: "#D97706"
  },
  "IT Part A": {
    bg: "#DBEAFE",
    color: "#2563EB"
  },
  "IT Part B": {
    bg: "#E0E7FF",
    color: "#4F46E5"
  }
};
const colors = [
  "blue", "purple", "green", "orange",
  "teal", "pink", "indigo"
];

function getData(key, fallback = {}) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}







function getSubjectProgress(subject) {
  const chapters = chapterPlan[subject] || [];

  const topicChapters = chapterTopics[subject] || [];

  const smartTopics = typeof getSmartTopics === "function"
    ? getSmartTopics(subject)
    : chapters;

  const isChemistry = subject === "Chemistry";

  // Chemistry में सभी 9 Chapters गिने जाएँगे
  const total = isChemistry
    ? topicChapters.reduce((sum, topics) => sum + topics.length, 0)
    : subject === "English"
      ? chapters.length
      : smartTopics.length;

  const completedIndexes = new Set();

  const unified = getData("pragatiUnifiedTopicProgress", {});

  const dailyData = getChapterDailyData();
  const today = getTodayDateKey();
  const subjectData = dailyData[today]?.[subject] || {};

 if (subject === "English") {
  const dates = Object.keys(dailyData)
    .filter(date => date <= today)
    .sort()
    .reverse();

  chapters.forEach((chapter, index) => {
    const latestStatus = dates
      .map(date => dailyData[date]?.English?.[index]?.__chapterDone)
      .find(status => typeof status === "boolean");

    if (latestStatus === true) {
      completedIndexes.add(index);
    }
  });
}
  
  else {
    // Chemistry के पहले 4 Chapters पहले से पूरे हैं
    const startChapter = isChemistry ? 4 : 0;

    let flatIndex = 0;
    let chemistryOffset = 0;

    topicChapters.forEach((topics, chapterIndex) => {

      // पहले 4 Chemistry Chapters को completed मानें
      if (isChemistry && chapterIndex < 4) {
        topics.forEach((topic, topicIndex) => {
          completedIndexes.add(flatIndex + topicIndex);
        });

        chemistryOffset += topics.length;
        flatIndex += topics.length;
        return;
      }

      if (chapterIndex < startChapter) return;

      topics.forEach((topic, topicIndex) => {
        const topicId = `${subject}_${chapterIndex}_${topicIndex}`;

        if (
          Object.prototype.hasOwnProperty.call(unified, topicId)
        ) {
          if (unified[topicId]?.done === true) {
            completedIndexes.add(flatIndex + topicIndex);
          }
        } else {
          const topicData = subjectData[chapterIndex] || {};

          if (topicData[topicIndex] === true) {
            completedIndexes.add(flatIndex + topicIndex);
          }
        }
      });

      flatIndex += topics.length;
    });

    // पुराने Smart Routine का डेटा सुरक्षित रखें
    if (typeof getSmartRoutineData === "function") {
      const smartData = getSmartRoutineData();
      const records = smartData.records || {};
      const smartToday = getSmartToday();

      Object.entries(records).forEach(([date, dailyRecord]) => {
        if (date > smartToday) return;

        const tasks = dailyRecord[subject]?.tasks || [];

        tasks.forEach(task => {
          if (
            task.done === true &&
            (task.part || 1) >= (task.duration || 1) &&
            Number.isInteger(task.topicIndex) &&
            task.topicIndex >= 0 &&
            task.topicIndex < smartTopics.length
          ) {
            const topicId = getCanonicalTopicIdForProgress(
              subject,
              task.topicIndex
            );

            if (
              topicId &&
              !Object.prototype.hasOwnProperty.call(unified, topicId)
            ) {
              completedIndexes.add(
                (isChemistry ? chemistryOffset : 0) + task.topicIndex
              );
            }
          }
        });
      });
    }
  }

  const completed = Math.min(completedIndexes.size, total);

  return {
    total,
    completed,
    percent: total
      ? Math.round((completed / total) * 100)
      : 0
  };
}


function getCanonicalTopicIdForProgress(subject, flatIndex) {
  const chapters = chapterTopics[subject] || [];
  const startChapter = subject === "Chemistry" ? 4 : 0;

  let count = 0;

  for (
    let chapterIndex = startChapter;
    chapterIndex < chapters.length;
    chapterIndex++
  ) {
    const topics = chapters[chapterIndex] || [];

    if (flatIndex < count + topics.length) {
      return `${subject}_${chapterIndex}_${flatIndex - count}`;
    }

    count += topics.length;
  }

  return null;
}







function sidebar() {
 const menuItems = [
  { page: "home", icon: "layout-dashboard", label: "Dashboard", link: "home.html" },
  { page: "subjects", icon: "graduation-cap", label: "Subjects", link: "subjects.html" },
  { page: "chapters", icon: "library-big", label: "Chapters", link: "chapters.html" },
  { page: "timetable", icon: "calendar-clock", label: "Timetable", link: "timetable.html" },
  { page: "daily-schedule", icon: "calendar-days", label: "Daily Schedule", link: "daily-schedule.html" },
  { page: "tasks", icon: "clipboard-check", label: "My Tasks", link: "tasks.html" },
  { page: "progress", icon: "chart-no-axes-combined", label: "Progress", link: "progress.html" },
  { page: "test", icon: "notebook-pen", label: "Tests & Marks", link: "test.html" }
];
  return `
    <aside class="sidebar">

      <div class="brand">
        <div class="brand-top">
          <div class="brand-icon">
  <img src="../assets/pragati-logo.png" alt="Pragati Logo">
</div>
          <div>
            <h1>Pragati</h1>
            <p>STUDY PLANNER</p>
          </div>
        </div>
        <div class="brand-tagline">
          आपकी पढ़ाई, आपकी प्रगति
        </div>
      </div>

      <div class="nav-heading">MAIN MENU</div>

      <nav class="side-nav">
        ${menuItems.map(item => `
          <a href="${item.link}"
             class="nav-link ${currentPage === item.page ? "active" : ""}">
            <span class="nav-icon">
  <i data-lucide="${item.icon}"></i>
</span>
            <span>${item.label}</span>
            ${currentPage === item.page ? '<span class="active-dot"></span>' : ''}
          </a>
        `).join("")}
      </nav>

      <div class="sidebar-spacer"></div>

  <div class="sidebar-motivation">
  <div class="motivation-icon">
    <i data-lucide="graduation-cap"></i>
  </div>

  <h3>Keep Growing!</h3>

  <p class="motivation-slogan">
    आज की मेहनत,<br>
    कल की पहचान!
  </p>

  <div class="motivation-footer">
    <i data-lucide="sparkles"></i>
    <span>Your progress matters</span>
  </div>
</div>
    

<div class="sidebar-footer">
  <span>✦</span> Pragati Study Planner
</div>

    </aside>
  `;
}

// LIGHT MODE ONLY
function toggleTheme() {
  document.body.classList.remove("dark-mode");
  localStorage.setItem("pragatiTheme", "light");
  updateThemeButton();
}

// THEME BUTTON UPDATE - LIGHT MODE ONLY
function updateThemeButton() {
  const btn = document.getElementById("themeToggleBtn");
  if (!btn) return;

  btn.innerHTML =
    '<i data-lucide="sun"></i><span>Light Mode</span>';

  if (window.lucide) lucide.createIcons();
}


console.log(
  "THEME CHECK:",
  localStorage.getItem("pragatiTheme"),
  document.body.className
);


function header() {
  return `
    <header class="top-header">

      <div class="header-left">
        <span class="header-welcome-tag">
          ✦ YOUR DAILY LEARNING SPACE
        </span>

        <h2>Pragati Study Planner</h2>
        <p>स्वागत है! आज अपनी पढ़ाई का लक्ष्य पूरा करें।</p>
      </div>

      <div class="header-right">

        <div class="premium-clock-card">

          <div class="clock-top-row">
            <span class="clock-live-dot"></span>
            <span class="clock-live-label">LIVE TIME</span>
            <span class="clock-timezone">IST</span>
          </div>

          <div class="clock-main">
            <strong id="liveClock">00:00:00</strong>
            <span id="clockPeriod">AM</span>
          </div>

          <div class="clock-date-row">
            <i data-lucide="calendar-days"></i>
            <strong id="todayDate">तारीख लोड हो रही है...</strong>
          </div>

        </div>

      </div>

    </header>
  `;
}



function updateLiveClock() {
  const now = new Date();

  const clock = document.getElementById("liveClock");
  const period = document.getElementById("clockPeriod");
  const date = document.getElementById("todayDate");

  const timeParts = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).formatToParts(now);

  const getPart = type =>
    timeParts.find(part => part.type === type)?.value || "";

  if (clock) {
    clock.textContent =
      `${getPart("hour")}:${getPart("minute")}:${getPart("second")}`;
  }

  if (period) {
    period.textContent = getPart("dayPeriod").toUpperCase();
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

updateLiveClock();
setInterval(updateLiveClock, 1000);




function subjectCards() {
  return (subjects || []).map((subject, index) => {
    const progress = getSubjectProgress(subject);

    return `
      <a class="subject-card ${colors[index % colors.length]}"
         href="chapters.html?subject=${encodeURIComponent(subject)}">
        <div class="subject-icon">${icons[subject] || "📘"}</div>
        <h3>${subject}</h3>
        <p>${progress.percent}% Complete</p>
        <div class="mini-progress">
          <span style="width:${progress.percent}%"></span>
        </div>
      </a>
    `;
  }).join("");
}

function timetableCard() {
  const dayIndex = new Date().getDay();
  const today = timetable?.[dayIndex] || [];

  return `
    <section class="panel">
      <div class="panel-heading">
        <h2>📅 आज का टाइम टेबल</h2>
        <a href="timetable.html">देखें →</a>
      </div>
      ${
        today.length
          ? today.map(item => `
              <div class="schedule-row">
                <span>🔵</span>
                <strong>${item[0] || ""}</strong>
                <span>${item[1] || ""}</span>
              </div>
            `).join("")
          : `<p class="empty-message">आज का टाइम टेबल उपलब्ध नहीं है।</p>`
      }
    </section>
  `;
}


function studyFocusCard() {
  const today = getSmartToday();
  const routine = getSmartRoutineForDate(today);

  let total = 0;
  let completed = 0;
  let focusSubject = "कोई विषय नहीं";

  subjects.forEach(subject => {
    const tasks = routine?.[subject]?.tasks || [];

    total += tasks.length;
    completed += tasks.filter(task => task.done).length;

    if (
      focusSubject === "कोई विषय नहीं" &&
      tasks.some(task => !task.done)
    ) {
      focusSubject = subject;
    }
  });

  const percent = total
    ? Math.round(completed / total * 100)
    : 0;

  const thoughts = [
    "हर दिन की छोटी मेहनत बड़ी सफलता बनती है।",
    "आज का एक कदम, कल की बड़ी जीत।",
    "लगातार प्रयास ही सफलता की चाबी है।",
    "अपने लक्ष्य पर ध्यान दो, परिणाम जरूर मिलेगा।"
  ];

  const thought = thoughts[today.slice(-2) % thoughts.length];

  return `
    <section class="panel study-focus-card">
      <div class="panel-heading">
        <h2><i data-lucide="target"></i> Study Focus</h2>
        <span>आज का लक्ष्य</span>
      </div>

      <div class="focus-progress">
        <div>
          <strong>${percent}%</strong>
          <p>आज की पढ़ाई पूरी हुई</p>
        </div>
        <div class="focus-icon">
  <i data-lucide="book-open-check"></i>
</div>
      </div>

      <div class="focus-progress-track">
        <div style="width:${percent}%"></div>
      </div>

      <div class="focus-details">
        <div>
        <span><i data-lucide="badge-check"></i></span>
          <strong>${completed}/${total}</strong>
          <small>Topics पूरे</small>
        </div>

        <div>
        <span><i data-lucide="book-open"></i></span>
        
          <strong>${focusSubject}</strong>
          <small>अगला Focus Subject</small>
        </div>
      </div>

      <div class="focus-thought">
      <i data-lucide="lightbulb"></i> ${thought}
      </div>

      <a href="timetable.html" class="focus-start-btn">
        पढ़ाई शुरू करें →
      </a>
    </section>
  `;
}


function tasksCard() {
  const today = getSmartToday();
  const routine = getSmartRoutineForDate(today);

  let allTasks = [];

  subjects.forEach(subject => {
    const tasks = routine?.[subject]?.tasks || [];

    tasks.forEach(task => {
      allTasks.push({
        subject,
        topic: task.topic,
        done: task.done,
        part: task.part,
        duration: task.duration
      });
    });
  });

  const completed = allTasks.filter(task => task.done).length;
  const total = allTasks.length;

  return `
    <section class="panel">
      <div class="panel-heading">
        <h2><i data-lucide="clipboard-check"></i> आज की पढ़ाई</h2>
        <a href="timetable.html">पूरा देखें →</a>
      </div>

      <div class="dashboard-task-summary">
        <strong>${completed}/${total}</strong>
        <span>Topics पूरे हुए</span>
      </div>

      ${
        allTasks.length
          ? allTasks.slice(0, 6).map(task => `
              <div class="task-row">
                <span class="task-dot">
                  ${task.done ? "✓" : "○"}
                </span>
                <div>
                  <strong>${task.subject}</strong>
                  <p>${task.topic}</p>
                  ${
                    task.duration > 1
                      ? `<small>भाग ${task.part}/${task.duration}</small>`
                      : ""
                  }
                </div>
              </div>
            `).join("")
          : `<p class="empty-message">आज के Topics अभी उपलब्ध नहीं हैं।</p>`
      }

      ${
        allTasks.length > 6
          ? `<p class="empty-message">और ${allTasks.length - 6} Topics बाकी हैं।</p>`
          : ""
      }
    </section>
  `;
}



function progressCard() {
  const today = getSmartToday();
  const routine = getSmartRoutineForDate(today);

  let total = 0;
  let completed = 0;

  subjects.forEach(subject => {
    const tasks = routine?.[subject]?.tasks || [];

    total += tasks.length;
    completed += tasks.filter(task => task.done).length;
  });

  const percent = total
    ? Math.round((completed / total) * 100)
    : 0;

  return `
    <section class="panel progress-panel">
      <div class="panel-heading">
       <h2><i data-lucide="goal"></i> आज का Daily Goal</h2>
        <a href="timetable.html">देखें →</a>
      </div>

      <div class="daily-goal-number">
        <strong>${percent}%</strong>
        <span>आज का लक्ष्य पूरा हुआ</span>
      </div>

      <div class="daily-goal-track">
        <div class="daily-goal-fill" style="width:${percent}%"></div>
      </div>

      <div class="daily-goal-stats">
        <div>
          <strong>${completed}</strong>
          <span>पूरे हुए</span>
        </div>
        <div>
          <strong>${total - completed}</strong>
          <span>बाकी</span>
        </div>
        <div>
          <strong>${total}</strong>
          <span>कुल Topics</span>
        </div>
      </div>

     <div class="success-message">
  ${percent === 100
    ? '<i data-lucide="trophy"></i> आज का लक्ष्य पूरा हो गया!'
    : '<i data-lucide="trending-up"></i> मेहनत जारी रखो, लक्ष्य पूरा होगा!'}
</div>
    </section>
  `;
}


function renderHome() {
  pageContent.innerHTML = `
    <div class="app-layout">
      ${sidebar()}

      <main class="main-area">
        ${header()}

        <section class="hero-banner">
          <div class="hero-books">📚 🎓</div>
          <div>
            <h1>Pragati Study Planner</h1>
            <h2>Plan • Study • Track • Achieve</h2>
          </div>
          <div class="hero-target">🎯</div>
        </section>
<section class="backup-section" style="margin:20px 0;">
  <div class="daily-progress-card">
    <h3>🛡️ Data Backup</h3>
    <p>अपनी पढ़ाई की पूरी Progress सुरक्षित रखें।</p>
    <button onclick="downloadPragatiBackup()">
      <i data-lucide="download"></i>
      Download Data Backup
    </button>
  </div>
</section>
<section class="quick-actions-section">
  <div class="section-heading">
    <h2><i data-lucide="rocket"></i> Quick Actions</h2>
    <span>एक क्लिक में जरूरी Pages</span>
  </div>

  <div class="quick-actions-grid">
    <a href="chapters.html" class="quick-action-card">
      <i data-lucide="library-big"></i>
      <strong>Chapters</strong>
      <small>अध्याय पढ़ें</small>
    </a>

    <a href="timetable.html" class="quick-action-card">
     	<i data-lucide="calendar-check"></i>
      <strong>Smart Routine</strong>
      <small>आज की पढ़ाई</small>
    </a>

    <a href="tasks.html" class="quick-action-card">
     	<i data-lucide="clipboard-check"></i>
      <strong>Tasks</strong>
      <small>काम पूरे करें</small>
    </a>

    <a href="test.html" class="quick-action-card">
     	<i data-lucide="file-chart-column"></i>
      <strong>Test & Marks</strong>
      <small>अंक सेव करें</small>
    </a>

    <a href="progress.html" class="quick-action-card">
    <i data-lucide="chart-no-axes-combined"></i>
      <strong>Progress</strong>
      <small>अपनी प्रगति देखें</small>
    </a>

    <a href="subjects.html" class="quick-action-card">
     <i data-lucide="graduation-cap"></i>
      <strong>Subjects</strong>
      <small>सभी विषय देखें</small>
    </a>
  </div>
</section>

        <section class="subjects-section">
          <div class="section-heading">
            <h2><i data-lucide="notebook-tabs"></i> हमारे विषय</h2>
            <a href="subjects.html">सभी देखें →</a>
          </div>
          <div class="subjects-grid">
            ${subjectCards()}
          </div>
        </section>

        <section class="dashboard-grid">
          ${studyFocusCard()}
          ${tasksCard()}
          ${progressCard()}
        </section>
      </main>
    </div>
  `;
 }
function downloadPragatiBackup() {
  const backupData = {
    backupDate: new Date().toISOString(),
    website: "Pragati Study Planner",
    localStorage: Object.fromEntries(
      Object.entries(localStorage)
    )
  };

  const json = JSON.stringify(backupData, null, 2);

  const blob = new Blob([json], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "pragati-data-backup.json";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
function renderSimplePage(title, content) {
  pageContent.innerHTML = `
    <div class="app-layout">
      ${sidebar()}
      <main class="main-area">
        ${header()}
        <section class="panel">
          <h2>${title}</h2>
          ${content}
        </section>
      </main>
    </div>
  `;
}

function renderSubjects() {
renderSimplePage('<i data-lucide="library-big"></i> हमारे विषय', `
    <div class="subjects-grid">${subjectCards()}</div>
  `);
}

// Chemistry के पहले 4 Chapters पहले से पूरे हैं


function getChapterDailyData() {
  try {
    return JSON.parse(
      localStorage.getItem("pragatiChapterDailyProgress") || "{}"
    );
  } catch (error) {
    return {};
  }
}




function renderChapters() {
  const params = new URLSearchParams(location.search);
  const selected = params.get("subject") || subjects[0];

  const today = getTodayDateKey();
  const requestedDate = params.get("day");
  const selectedDate =
    requestedDate && requestedDate <= today ? requestedDate : today;

 const dailyData = getChapterDailyData();
const chapters = chapterPlan[selected] || [];

const subjectData = {
  ...(dailyData[selectedDate]?.[selected] || {})
};

// English के पुराने completed chapters आगे के दिनों में भी दिखाएँ
if (selected === "English") {

  const dates = Object.keys(dailyData)
    .filter(date => date <= selectedDate)
    .sort();

  dates.forEach(date => {
    const dayData = dailyData[date]?.English || {};

    Object.keys(dayData).forEach(index => {
      const status = dayData[index]?.__chapterDone;

      if (typeof status === "boolean") {
        subjectData[index] = {
          ...(subjectData[index] || {}),
          __chapterDone: status
        };
      }
    });
  });
}

  const isEnglish = selected === "English";


const unified = getData("pragatiUnifiedTopicProgress", {});

const totalTopics = isEnglish
  ? chapters.length
  : chapters.reduce(
      (sum, _, index) =>
        sum + (chapterTopics[selected]?.[index] || []).length,
      0
    );

const completedTopics = isEnglish
  ? chapters.filter((_, index) =>
      subjectData[index]?.__chapterDone === true
    ).length
  : chapters.reduce((sum, _, index) => {
      const topics = chapterTopics[selected]?.[index] || [];

      const permanentlyDone =
        permanentlyCompletedChapters[selected]?.includes(index) || false;

      const doneCount = topics.filter((_, ti) => {
        const topicId = `${selected}_${index}_${ti}`;

        return permanentlyDone ||
          unified[topicId]?.done === true;
      }).length;

      return sum + doneCount;
    }, 0);

const percent = totalTopics
  ? Math.round((completedTopics / totalTopics) * 100)
  : 0;


  const isToday = selectedDate === today;

  const content = `
    <div class="chapter-subject-tabs">
      ${subjects.map(subject => `
        <button class="chapter-tab ${selected === subject ? "active" : ""}"
          onclick="selectChapterSubject('${subject}')">
          <i data-lucide="${icons[subject] || "book-open"}"></i>
<span>${subject}</span>
        </button>
      `).join("")}
    </div>

    <div class="daily-progress-card">
      <div class="daily-progress-heading">
        <div>
          <h3><i data-lucide="chart-no-axes-combined"></i> Daily ${isEnglish ? "Chapter" : "Topic"} Progress</h3>
          <p>${isToday ? "आज की पढ़ाई" : "पुरानी तारीख की Progress"}</p>
        </div>
        <strong>${percent}%</strong>
      </div>
      <div class="daily-progress-track">
        <span style="width:${percent}%"></span>
      </div>
      <div class="daily-progress-info">
        <span>✓ ${completedTopics} पूरे</span>
        <span>${totalTopics - completedTopics} बाकी</span>
        <span>कुल ${totalTopics} ${isEnglish ? "Chapters" : "Topics"}</span>
      </div>
      <div class="daily-date-picker">
        <label for="chapterProgressDate">📅 किसी दिन की Progress देखें</label>
        <input type="date" id="chapterProgressDate"
          value="${selectedDate}" max="${today}"
          onchange="selectChapterDate(this.value)">
      </div>
    </div>

    <div class="chapter-subject-content">
      <div class="chapter-section-heading">
        <div class="chapter-subject-icon">
  <i data-lucide="${icons[selected] || "book-open"}"></i>
</div>
        <div>
          <h3>${selected}</h3>
          <p>अपने अध्याय और टॉपिक्स पढ़ें</p>
        </div>
        <span class="chapter-total">${chapters.length} Chapters</span>
      </div>

      <div class="chapter-grid">
        ${chapters.map((chapter, index) => {
          const topics = chapterTopics[selected]?.[index] || [];
          const topicData = subjectData[index] || {};

          const done = topics.filter((_, ti) => {
  const topicId = `${selected}_${index}_${ti}`;

  return permanentlyCompletedChapters[selected]?.includes(index) ||
    unified[topicId]?.done === true;
}).length;

          const isCompleted = topics.length > 0 && done === topics.length;
const englishDone = topicData.__chapterDone === true;

const permanentlyDone =
  permanentlyCompletedChapters[selected]?.includes(index) || false;

const chapterCompleted = isEnglish
  ? englishDone
  : (permanentlyDone || isCompleted);
          return `
            <details class="chapter-card ${chapterCompleted ? "chapter-completed" : ""}">
              <summary>
                <span class="chapter-number">${String(index + 1).padStart(2, "0")}</span>
                <span class="chapter-title">
  ${chapter}
  <small>
    ${isEnglish
      ? (englishDone ? "✓ Chapter Complete" : "Chapter बाकी")
      : `${done}/${topics.length} Topics ${isCompleted ? "✓ Complete" : ""}`}
  </small>
</span>

${isEnglish ? `
  <input type="checkbox"
    class="english-chapter-checkbox"
    ${englishDone ? "checked" : ""}
    ${!isToday ? "disabled" : ""}
    onclick="event.stopPropagation()"
    onchange="toggleEnglishChapterCompletion(${index}, this.checked)">
` : ""}
                <span class="chapter-arrow">
                  <i data-lucide="chevron-down"></i>
                </span>
              </summary>

              <div class="chapter-topics">
              <div class="chapter-notes">
 <h3><i data-lucide="notebook-pen"></i> Chapter Notes</h3>


<div class="notes-toolbar">

<button type="button" onclick="formatNoteText('bold')">
  <b>B</b>
</button>

<button type="button" onclick="formatNoteText('italic')">
  <i>I</i>
</button>

<button type="button" onclick="formatNoteText('underline')">
  <u>U</u>
</button>

  <button type="button" class="highlight-btn yellow"
    onclick="highlightNoteText('${selected}', ${index}, '#fef08a')">🟡</button>

  <button type="button" class="highlight-btn green"
    onclick="highlightNoteText('${selected}', ${index}, '#bbf7d0')">🟢</button>

  <button type="button" class="highlight-btn blue"
    onclick="highlightNoteText('${selected}', ${index}, '#bfdbfe')">🔵</button>

  <button type="button" class="highlight-btn pink"
    onclick="highlightNoteText('${selected}', ${index}, '#fbcfe8')">🩷</button>

  <button type="button" class="highlight-btn purple"
    onclick="highlightNoteText('${selected}', ${index}, '#ddd6fe')">🟣</button>
</div>


  
<div
  class="chapter-notes-input"
  contenteditable="true"
  data-notes-key="${selected}|${index}"
  data-placeholder="इस Chapter के महत्वपूर्ण Notes यहाँ लिखें..."
  oninput="saveChapterNote('${selected}', ${index}, this.innerHTML)"
>${getChapterNote(selected, index)}</div>


<div class="notes-actions">
  <button type="button"
    onclick="copyChapterNote('${selected}', ${index})">
  <i data-lucide="copy"></i> Copy Notes
  </button>

  <button type="button"
    onclick="clearChapterNote('${selected}', ${index})">
  <i data-lucide="trash-2"></i> Clear Notes
  </button>
</div>


  <small>आपके Notes अपने आप सेव हो जाएंगे।</small>
</div>
                ${topics.length ? topics.map((topic, ti) => `
                  <label class="chapter-topic topic-check-row">
                    <input type="checkbox"
                     ${(permanentlyCompletedChapters[selected]?.includes(index) || unified[selected + "_" + index + "_" + ti]?.done === true) ? "checked" : ""}
                     ${(!isToday || permanentlyCompletedChapters[selected]?.includes(index)) ? "disabled" : ""}
                      onchange="toggleTopicCompletion('${selected}', ${index}, ${ti}, this.checked)">
                    <span>${topic}</span>
                  </label>
                `).join("") : `
                  <p class="empty-topics">इस अध्याय के टॉपिक्स अभी उपलब्ध नहीं हैं।</p>
                `}
              </div>
            </details>
          `;
        }).join("")}
      </div>
    </div>
  `;

renderSimplePage('<i data-lucide="folder-tree"></i> Chapters & Topics', content);
  lucide.createIcons();
}



function selectChapterSubject(subject) {
  const params = new URLSearchParams(location.search);
  params.set("subject", subject);

  history.pushState({}, "", `${location.pathname}?${params.toString()}`);

  renderChapters();
  lucide.createIcons();
}

/* DAILY CHAPTER PROGRESS FUNCTIONS */

// आज की तारीख
function getTodayDateKey() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Subject बदलना
function selectChapterSubject(subject) {
  const params = new URLSearchParams(location.search);

  params.set("subject", subject);

  history.pushState(
    {},
    "",
    `${location.pathname}?${params.toString()}`
  );

  renderChapters();
  lucide.createIcons();
}

// पुरानी तारीख की Progress देखना
function selectChapterDate(date) {
  if (!date || date > getTodayDateKey()) return;

  const params = new URLSearchParams(location.search);

  params.set("day", date);

  history.pushState(
    {},
    "",
    `${location.pathname}?${params.toString()}`
  );

  renderChapters();
  lucide.createIcons();
}

// Chapter पूरा करना


function toggleTopicCompletion(subject, chapterIndex, topicIndex, checked) {
  const today = getTodayDateKey();

  const params = new URLSearchParams(location.search);
  const selectedDate = params.get("day") || today;

  if (selectedDate !== today) return;

  const data = getChapterDailyData();

  if (!data[today]) data[today] = {};
  if (!data[today][subject]) data[today][subject] = {};
  if (!data[today][subject][chapterIndex] ||
      typeof data[today][subject][chapterIndex] !== "object") {
    data[today][subject][chapterIndex] = {};
  }

  // Chapters Page का पुराना डेटा सुरक्षित रखें
  data[today][subject][chapterIndex][topicIndex] = checked;

  localStorage.setItem(
    "pragatiChapterDailyProgress",
    JSON.stringify(data)
  );

  // साझा Progress रिकॉर्ड
  const unified = getData("pragatiUnifiedTopicProgress", {});

  const topic = chapterTopics[subject]?.[chapterIndex]?.[topicIndex];

  if (topic) {
    const topicId = `${subject}_${chapterIndex}_${topicIndex}`;

    unified[topicId] = {
      subject,
      chapterIndex,
      topicIndex,
      topic,
      done: checked
    };

    saveData("pragatiUnifiedTopicProgress", unified);
  }

 renderChapters();



if (typeof lucide !== "undefined") {
  lucide.createIcons();
}
}


function toggleEnglishChapterCompletion(chapterIndex, checked) {
  const today = getTodayDateKey();

  const data = getChapterDailyData();

  if (!data[today]) data[today] = {};
  if (!data[today]["English"]) data[today]["English"] = {};

  if (!data[today]["English"][chapterIndex]) {
    data[today]["English"][chapterIndex] = {};
  }

  data[today]["English"][chapterIndex].__chapterDone = checked;

  localStorage.setItem(
    "pragatiChapterDailyProgress",
    JSON.stringify(data)
  );
// English Chapter Progress को My Tasks से Sync करें
const routine = getSmartRoutineForDate(today);

if (routine?.English) {
  routine.English.tasks.forEach(task => {
    if (task.topicIndex === chapterIndex) {
      task.done = checked;
    }
  });

  const routineData = getSmartRoutineData();
  routineData.records[today] = routine;

  saveSmartRoutineData(routineData);
}
  renderChapters();
}


// CHAPTER NOTES SYSTEM

function getChapterNote(subject, chapterIndex) {
  const notes = getData("pragatiChapterNotes", {});
  return notes[subject]?.[chapterIndex] || "";
}

function saveChapterNote(subject, chapterIndex, value) {
  const notes = getData("pragatiChapterNotes", {});

  if (!notes[subject]) {
    notes[subject] = {};
  }

  notes[subject][chapterIndex] = value;

  saveData("pragatiChapterNotes", notes);
}


// HIGHLIGHT SELECTED NOTE TEXT
function highlightNoteText(subject, chapterIndex, color) {
  const selection = window.getSelection();

  if (!selection || selection.isCollapsed) {
    alert("पहले Notes में कोई Text Select करें!");
    return;
  }

  const range = selection.getRangeAt(0);
  const node = range.commonAncestorContainer;
  const parent = node.nodeType === 1 ? node : node.parentElement;
  const editor = parent.closest(".chapter-notes-input");

  if (!editor) {
    alert("पहले Notes में Text Select करें!");
    return;
  }

  const span = document.createElement("span");
  span.style.backgroundColor = color;

  span.appendChild(range.extractContents());
  range.insertNode(span);

  saveChapterNote(subject, chapterIndex, editor.innerHTML);

  selection.removeAllRanges();
}


function formatNoteText(command) {
  document.execCommand(command, false, null);

  const selection = window.getSelection();

  if (!selection.rangeCount) return;

  let node = selection.anchorNode;
  if (node && node.nodeType !== 1) {
    node = node.parentElement;
  }

  const editor = node?.closest(".chapter-notes-input");

  if (editor) {
    const chapter = editor.closest(".chapter-topics");
    const textarea = editor;

    // Save formatted notes
    const notesKey = editor.getAttribute("data-notes-key");

    if (notesKey) {
      const [subject, chapterIndex] = notesKey.split("|");
      saveChapterNote(subject, Number(chapterIndex), editor.innerHTML);
    }
  }
}

// COPY CHAPTER NOTES
function copyChapterNote(subject, chapterIndex) {
  const note = getChapterNote(subject, chapterIndex);

  if (!note.trim()) {
    alert("अभी कोई Note नहीं लिखा है!");
    return;
  }

  navigator.clipboard.writeText(note)
    .then(() => alert("Notes Copy हो गए!"))
    .catch(() => alert("Notes Copy नहीं हो पाए।"));
}

// CLEAR CHAPTER NOTES
function clearChapterNote(subject, chapterIndex) {
  const confirmClear = confirm("क्या आप ये Notes हटाना चाहते हैं?");

  if (!confirmClear) return;

  const notes = getData("pragatiChapterNotes", {});

  if (notes[subject]) {
    delete notes[subject][chapterIndex];
  }

  saveData("pragatiChapterNotes", notes);

  renderChapters();
  lucide.createIcons();
}




function renderTimetable() {
  const today = getSmartToday();

  const dates = Array.from({ length: 7 }, (_, index) =>
    addSmartDays(today, index)
  );

  const todayRoutine = getSmartRoutineForDate(today);

  let totalTasks = 0;
  let completedTasks = 0;

  subjects.forEach(subject => {
    const tasks = todayRoutine?.[subject]?.tasks || [];

    totalTasks += tasks.length;
    completedTasks += tasks.filter(task => task.done).length;
  });

 const percent = totalTasks > 0
  ? Math.round((completedTasks / totalTasks) * 100)
  : 0;
  const estimatedDays = getSmartTotalEstimatedDays();
  const estimatedCompletionDate = addSmartDays(
  today,
  Math.max(estimatedDays - 1, 0)
);
  const subjectEstimates = subjects.map(subject => {
  const days = getSmartEstimatedDays(subject);

  const date = addSmartDays(
    today,
    Math.max(days - 1, 0)
  );

  return {
    subject,
    days,
    date
  };
});
    
  const content = `
  <div class="daily-progress-card">
      <div class="daily-progress-heading">
        <div>
          <h3 class="smart-routine-title">
  <i data-lucide="book-open"></i>
  <span>7 दिनों का Smart Study Routine</span>
</h3>
          <p>आज से अगले 6 दिनों तक की पढ़ाई</p>
        </div>
        <strong>${percent}%</strong>
      </div>

      <div class="daily-progress-track">
        <span style="width:${percent}%"></span>
      </div>

      <div class="daily-progress-info">
        <span>✓ ${completedTasks} पूरे</span>
        <span>${totalTasks - completedTasks} बाकी</span>
        <span>आज के Tasks</span>
      </div>
    </div>
  <div class="smart-estimate-card">
  <div class="smart-estimate-icon">
  <i data-lucide="graduation-cap"></i>
</div>

  <div class="smart-estimate-content">
    <h3>पूरा Syllabus कब तक होगा?</h3>

    <div class="smart-estimate-number">
      ${estimatedDays} दिन
    </div>

    <p>सभी Subjects के बचे हुए Topics पूरे करने का अनुमान</p>


<div class="smart-estimate-date">
  <i data-lucide="calendar-check"></i>
सभी Subjects की अनुमानित Completion Date:
  <strong>${formatSmartDate(estimatedCompletionDate)}</strong>
</div>

<div class="smart-subject-estimates">
  <h3 class="subject-completion-title">
  <i data-lucide="book-check"></i>
  <span>Subject-wise Completion</span>
</h3>

  ${subjectEstimates.map(item => `
    <div class="smart-subject-estimate-row">
      <span>
  <i data-lucide="${icons[item.subject] || "book-open"}"></i>
  ${item.subject}
</span>

      <div>
        <strong>${item.days} दिन</strong>
        <small>${formatSmartDate(item.date)}</small>
      </div>
    </div>
  `).join("")}
</div>

  </div>
</div>
    



    ${dates.map((date, dayIndex) => {
      const routine = getSmartRoutineForDate(date);
      const isToday = date === today;

      
return `
  <details class="smart-day-section ${isToday ? "smart-day-today" : ""}">
    <summary class="smart-day-heading">
      <div>
        <h2>
          ${isToday
  ? '<i data-lucide="sun"></i> आज का Routine'
  : '<i data-lucide="calendar-days"></i> ' + formatSmartDate(date)}
        </h2>
        <p>${formatSmartDate(date)}</p>
      </div>

      <span class="smart-day-badge">
        ${isToday ? "आज" : "Day " + (dayIndex + 1)}
      </span>
    </summary>

    <div class="smart-routine-grid">
      ${subjects.map(subject => {
        const tasks = routine?.[subject]?.tasks || [];

        return `
          <div class="smart-routine-card">
            <div class="smart-routine-top">
              <span
  class="smart-subject-icon"
  style="background:${subjectColors[subject]?.bg || "#EDEBFF"}; color:${subjectColors[subject]?.color || "#6254c7"};"
>
  <i data-lucide="${icons[subject] || "book-open"}"></i>
</span>
              <span class="smart-subject-name">${subject}</span>
            </div>

            ${
              tasks.length
                ? tasks.map((task, index) => `
                    <div class="smart-topic-item ${task.done ? "routine-done" : ""}">
                      <div class="smart-topic">
                        ${task.topic}
                      </div>

                      ${
                        task.duration > 1
                          ? `<div class="smart-part-label">
                              दिन ${task.part}/${task.duration}
                            </div>`
                          : ""
                      }

                      ${
                        isToday
                          ? `<label class="smart-check-row">
                              <input
                                type="checkbox"
                                ${task.done ? "checked" : ""}
                                onchange="toggleSmartRoutineTopic('${subject}', ${index}, this.checked)"
                              >
                             <span>
  ${task.done
    ? "✓ शानदार! Topic पूरा हुआ"
    : "○ पूरा होने पर Tick करें"}
</span>
                            </label>`
                          : `<div class="smart-future-label">
                             ${task.done ? "✓ Topic पूरा हुआ" : "◷ आने वाला Topic"}
                            </div>`
                      }
                    </div>
                  `).join("")
                : `<div class="smart-topic">
    ${
      subject === "IT Part B"
        ? "🔒 IT Part A पूरा होने पर शुरू होगा"
        : "🎉 इस Subject का Syllabus पूरा हो गया!"
    }
  </div>`
            }
          </div>
        `;
      }).join("")}
    </div>
  </details>
`;

    
    }).join("")}

   <div class="routine-note">
  <i data-lucide="lightbulb"></i>
  अधूरे Topics अगले दिन भी रहेंगे। पूरा Topic अगली बार आगे बढ़ेगा।
</div>
  `;

 renderSimplePage('<i data-lucide="graduation-cap"></i> Smart Study Routine', content);
  lucide.createIcons();
}




const extraStudyTasks = {
  Maths: [
    "10 सवाल हल करना",
    "5 पुराने सवाल दोहराना",
    "आज का छोटा टेस्ट देना"
  ],
  Physics: [
    "5 Numerical हल करना",
    "महत्वपूर्ण सूत्रों का रिवीजन",
    "5 Conceptual प्रश्न हल करना"
  ],
  Chemistry: [
    "10 प्रश्न हल करना",
    "रासायनिक समीकरणों का अभ्यास",
    "महत्वपूर्ण परिभाषाएँ दोहराना"
  ],
  English: [
    "प्रश्न-उत्तर लिखकर अभ्यास करना",
    "10 नए शब्दों के अर्थ याद करना",
    "एक बार पाठ का रिवीजन करना"
  ],
  "English Grammar": [
    "10 वाक्य बनाने का अभ्यास",
    "Grammar के 10 प्रश्न हल करना",
    "छोटा Grammar टेस्ट देना"
  ],
  "IT Part A": [
    "5 महत्वपूर्ण प्रश्न हल करना",
    "मुख्य बिंदुओं का रिवीजन करना",
    "एक छोटा टेस्ट देना"
  ],
  "IT Part B": [
    "5 Programming प्रश्न हल करना",
    "एक छोटा Program लिखना",
    "महत्वपूर्ण प्रश्नों का रिवीजन करना"
  ]
};

function getExtraTaskStatus() {
  return JSON.parse(
    localStorage.getItem("pragatiExtraTaskStatus") || "{}"
  );
}

function toggleExtraStudyTask(subject, index, checked) {
  const date = getSmartToday();
  const status = getExtraTaskStatus();
  const key = `${date}_${subject}_${index}`;

  status[key] = checked;

  localStorage.setItem(
    "pragatiExtraTaskStatus",
    JSON.stringify(status)
  );

  renderTasks();
  lucide.createIcons();
}



function renderTasks() {
  const routine = getSmartRoutineForDate(getSmartToday());

  const partA = routine?.["IT Part A"];
  const partATopics = getSmartTopics("IT Part A");

  const isPartAComplete =
    partA &&
    partA.nextIndex >= partATopics.length &&
    (partA.tasks || []).every(task => task.done);

  const taskSubjects = (subjects || []).filter(subject =>
    subject !== "IT Part B" || isPartAComplete
  );

  
const extraStatus = getExtraTaskStatus();

let totalTasks = 0;
let completedTasks = 0;

taskSubjects.forEach(subject => {
  const routineTasks = routine?.[subject]?.tasks || [];
  const extraTasks = extraStudyTasks[subject] || [];

  totalTasks += routineTasks.length + extraTasks.length;

  completedTasks += routineTasks.filter(task => task.done).length;

  extraTasks.forEach((task, index) => {
    const key = `${getSmartToday()}_${subject}_${index}`;

    if (extraStatus[key] === true) {
      completedTasks++;
    }
  });
});

const progress = totalTasks
  ? Math.round((completedTasks / totalTasks) * 100)
  : 0;


  const content = `
    <div class="tasks-dashboard">

      <div class="tasks-overview">
        <div>
          <h2>आज के काम</h2>
          <p>आज के निर्धारित टॉपिक्स पूरे करें।</p>
        </div>

        <div class="tasks-progress-number">${progress}%</div>

        <div class="tasks-progress-track">
          <div class="tasks-progress-fill" style="width:${progress}%"></div>
        </div>

        <div class="tasks-progress-info">
          <span>✓ ${completedTasks} पूरे</span>
          <span>${totalTasks - completedTasks} बाकी</span>
        </div>
      </div>

      <div class="tasks-subject-grid">

        ${taskSubjects.map(subject => {
          
const tasks = routine?.[subject]?.tasks || [];
const extraTasks = extraStudyTasks[subject] || [];

const done = tasks.filter(task => task.done).length;

const extraDone = extraTasks.filter((task, index) => {
  const key = `${getSmartToday()}_${subject}_${index}`;
  return extraStatus[key] === true;
}).length;

const totalSubjectTasks = tasks.length + extraTasks.length;


          return `
            <div class="tasks-subject-card">

              <div class="tasks-subject-header">
                <div>
                  <span class="tasks-subject-icon">
  <i data-lucide="${icons[subject] || "book-open"}"></i>
</span>
                  <h3>${subject}</h3>
                </div>

                <span class="tasks-count">
                  ${done + extraDone}/${totalSubjectTasks}
                </span>
              </div>

              <div class="tasks-mini-progress">
                <div style="width:${
                  totalSubjectTasks
  ? (done + extraDone) / totalSubjectTasks * 100
  : 0
                }%"></div>
              </div>

              ${
                tasks.length
                  ? tasks.map((task, index) => `
                    <label class="task-row ${isUnifiedSmartTaskDone(subject, task) ? "completed" : ""}">
                      <input
                        type="checkbox"
                        ${isUnifiedSmartTaskDone(subject, task) ? "checked" : ""}
                        onchange="toggleSmartRoutineTopic('${subject}', ${index}, this.checked)"
                      >
                      <span>
                        ${task.topic}
                        ${
                          task.duration > 1
                            ? `<small> (भाग ${task.part}/${task.duration})</small>`
                            : ""
                        }
                      </span>
                    </label>
                  `).join("")
                  : `<p class="task-empty">आज के लिए कोई नया टॉपिक बाकी नहीं है।</p>`
              }

              <div class="extra-tasks-heading">
              <i data-lucide="notebook-pen"></i> अतिरिक्त अभ्यास
              </div>

              ${extraTasks.map((task, index) => {
                const key = `${getSmartToday()}_${subject}_${index}`;
                const checked = extraStatus[key] === true;

                return `
                  <label class="task-row ${checked ? "completed" : ""}">
                    <input
                      type="checkbox"
                      ${checked ? "checked" : ""}
                      onchange="toggleExtraStudyTask('${subject}', ${index}, this.checked)"
                    >
                    <span>${task}</span>
                  </label>
                `;
              }).join("")}

            </div>
          `;
        }).join("")}

      </div>
    </div>
  `;

 renderSimplePage('<i data-lucide="clipboard-check"></i> मेरे काम', content);
  lucide.createIcons();
}



function toggleStudyTask(subject, index, checked) {
  const status = getTaskStatus();
  const key = `${subject}_${index}`;

  status[key] = checked;
  saveTaskStatus(status);

  renderTasks();
  lucide.createIcons();
}



// DAILY PROGRESS HISTORY DATA

function getDailySmartProgress(dateKey) {
  const data = getSmartRoutineData();
  const record = data.records[dateKey] || {};

  let total = 0;
  let completed = 0;

  (subjects || []).forEach(subject => {
    const tasks = record[subject]?.tasks || [];

    total += tasks.length;
    completed += tasks.filter(task => task.done === true).length;
  });

  return {
    total,
    completed,
    remaining: total - completed,
    percent: total
      ? Math.round((completed / total) * 100)
      : 0
  };
}

function getLastSevenProgressDays() {
  const today = getSmartToday();

  return Array.from({ length: 7 }, (_, index) => {
    const date = addSmartDays(today, index - 6);

    return {
      date,
      ...getDailySmartProgress(date)
    };
  });
}


function renderProgress(historyDate = getSmartToday()) {
    const selectedDay = getDailySmartProgress(historyDate);
  const weeklyHistory = getLastSevenProgressDays();
  const progressData = (subjects || []).map(subject => {
    const p = getSubjectProgress(subject);

    return {
      subject,
      percent: p.percent,
      completed: p.completed,
      total: p.total,
      icon: icons[subject] || "book-open"
    };
  });

  const totalCompleted = progressData.reduce(
    (sum, item) => sum + item.completed, 0
  );

  const totalTopics = progressData.reduce(
    (sum, item) => sum + item.total, 0
  );

  const overallPercent = totalTopics
    ? Math.round(totalCompleted / totalTopics * 100)
    : 0;

  const completedSubjects = progressData.filter(
    item => item.percent === 100
  ).length;

  const content = progressData.map(item => `
    <div class="progress-subject-card">

      <div class="progress-subject-header">
        <div class="progress-subject-icon">
          <i data-lucide="${item.icon}"></i>
        </div>

        <div class="progress-subject-title">
          <h3>${item.subject}</h3>
          <p>${item.completed} / ${item.total} टॉपिक्स पूरे</p>
        </div>

        <div class="progress-subject-percent">
          ${item.percent}%
        </div>
      </div>

      <div class="progress-subject-track">
        <div style="width:${item.percent}%"></div>
      </div>

      <div class="progress-subject-footer">
        <span>पूरे: ${item.completed}</span>
        <span>बाकी: ${item.total - item.completed}</span>
      </div>

    </div>
  `).join("");

  const pageContent = `
    <div class="progress-dashboard">

      <div class="progress-welcome">
        <div>
          <span class="progress-small-label">YOUR LEARNING JOURNEY</span>
          <h2>मेरी पढ़ाई की प्रोग्रेस</h2>
          <p>हर दिन थोड़ा आगे बढ़ें, सफलता करीब आएगी।</p>
        </div>

        <div class="progress-welcome-icon">
          <i data-lucide="graduation-cap"></i>
        </div>
      </div>

      <div class="progress-summary-grid">

        <div class="progress-summary-card overall">
          <div class="progress-summary-icon">
            <i data-lucide="chart-no-axes-combined"></i>
          </div>
          <p>Overall Progress</p>
          <h2>${overallPercent}%</h2>
          <span>सभी विषयों की कुल प्रोग्रेस</span>
        </div>

        <div class="progress-summary-card">
          <div class="progress-summary-icon">
            <i data-lucide="check-circle"></i>
          </div>
          <p>पूरे हुए टॉपिक्स</p>
          <h2>${totalCompleted}</h2>
          <span>कुल ${totalTopics} टॉपिक्स में से</span>
        </div>

        <div class="progress-summary-card">
          <div class="progress-summary-icon">
            <i data-lucide="book-open"></i>
          </div>
          <p>बाकी टॉपिक्स</p>
          <h2>${totalTopics - totalCompleted}</h2>
          <span>अभी पढ़ना बाकी है</span>
        </div>

        <div class="progress-summary-card">
          <div class="progress-summary-icon">
            <i data-lucide="trophy"></i>
          </div>
          <p>पूरे हुए विषय</p>
          <h2>${completedSubjects}/${progressData.length}</h2>
          <span>100% Complete Subjects</span>
        </div>

      </div>

      <div class="progress-chart-card">
        <div class="progress-section-heading">
          <div>
            <h3>विषय के अनुसार प्रोग्रेस</h3>
            <p>हर Subject की पढ़ाई की स्थिति</p>
          </div>
          <i data-lucide="chart-column"></i>
        </div>

        <div class="chart-container">
          <canvas id="subjectProgressChart"></canvas>
        </div>
      </div>

      <div class="progress-list-section">
        <div class="progress-section-heading">
          <div>
            <h3>Subject-wise Details</h3>
            <p>हर विषय की पूरी जानकारी</p>
          </div>
          <i data-lucide="layers"></i>
        </div>

     
        <div class="progress-list">
          ${content}
        </div>
      </div>

      <div class="daily-history-card">

        <div class="progress-section-heading">
          <div>
            <h3>Daily Progress History</h3>
            <p>किसी भी तारीख की पढ़ाई का रिकॉर्ड देखें</p>
          </div>
          <i data-lucide="calendar-days"></i>
        </div>

        <div class="history-date-selector">
          <label for="progressHistoryDate">तारीख चुनें</label>
          <input
            type="date"
            id="progressHistoryDate"
            value="${historyDate}"
            max="${getSmartToday()}"
            onchange="renderProgress(this.value)"
          >
        </div>

        <div class="history-summary-grid">
          <div class="history-stat">
            <span>कुल Tasks</span>
            <strong>${selectedDay.total}</strong>
          </div>

          <div class="history-stat">
            <span>पूरे हुए</span>
            <strong>${selectedDay.completed}</strong>
          </div>

          <div class="history-stat">
            <span>बाकी</span>
            <strong>${selectedDay.remaining}</strong>
          </div>

          <div class="history-stat">
            <span>Completion</span>
            <strong>${selectedDay.percent}%</strong>
          </div>
        </div>

        <div class="history-progress-track">
          <div style="width:${selectedDay.percent}%"></div>
        </div>

        <div class="weekly-history-chart">
          <h3>पिछले 7 दिनों की प्रोग्रेस</h3>
          <p>रोज़ की पढ़ाई का तुलनात्मक रिकॉर्ड</p>
          <div class="chart-container">
            <canvas id="weeklyProgressChart"></canvas>
          </div>
        </div>

      </div>

    </div>
  `;


  renderSimplePage('<i data-lucide="chart-no-axes-combined"></i> मेरी प्रोग्रेस', pageContent);

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  const canvas = document.getElementById("subjectProgressChart");

  if (canvas && typeof Chart !== "undefined") {
    if (typeof Chart.getChart === "function") {
      const oldChart = Chart.getChart(canvas);
      if (oldChart) oldChart.destroy();
    }

    new Chart(canvas, {
  type: "bar",

  data: {
    labels: progressData.map(item => item.subject),

    datasets: [{
      label: "Progress",
      data: progressData.map(item => item.percent),

      backgroundColor: [
        "rgba(99, 102, 241, 0.88)",
        "rgba(14, 165, 233, 0.88)",
        "rgba(16, 185, 129, 0.88)",
        "rgba(245, 158, 11, 0.88)",
        "rgba(236, 72, 153, 0.88)",
        "rgba(139, 92, 246, 0.88)",
        "rgba(20, 184, 166, 0.88)"
      ],

      borderColor: [
        "#6366f1", "#0ea5e9", "#10b981",
        "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6"
      ],

      borderWidth: 1,
      borderRadius: 12,
      borderSkipped: false,
      maxBarThickness: 42
    }]
  },

  options: {
    responsive: true,
    maintainAspectRatio: false,

    animation: {
      duration: 1000,
      easing: "easeOutQuart"
    },

    layout: {
      padding: {
        top: 12,
        right: 10
      }
    },

    scales: {
      y: {
        beginAtZero: true,
        max: 100,

        ticks: {
          stepSize: 20,
          color: "#64748b",
          font: {
            size: 11,
            weight: "600"
          },
          callback: value => value + "%"
        },

        grid: {
          color: "rgba(148, 163, 184, 0.16)",
          drawBorder: false
        },

        border: {
          display: false
        }
      },

      x: {
        ticks: {
          color: "#475569",
          font: {
            size: 11,
            weight: "600"
          }
        },

        grid: {
          display: false
        },

        border: {
          display: false
        }
      }
    },

    plugins: {
      legend: {
        display: false
      },

      tooltip: {
        backgroundColor: "#1e1b4b",
        titleColor: "#ffffff",
        bodyColor: "#e0e7ff",
        padding: 12,
        cornerRadius: 10,
        displayColors: false,

        callbacks: {
          label: context => `Progress: ${context.raw}%`
        }
      }
    }
  }
});}

  const weeklyCanvas = document.getElementById("weeklyProgressChart");
    // LAST 7 DAYS PROGRESS CHART

new Chart(weeklyCanvas, {
  type: "line",

  data: {
    labels: weeklyHistory.map(item => {
      const date = new Date(item.date + "T00:00:00");

      return date.toLocaleDateString("hi-IN", {
        day: "numeric",
        month: "short"
      });
    }),

    datasets: [{
      label: "Daily Progress (%)",
      data: weeklyHistory.map(item => item.percent),

      borderColor: "#6366f1",
      backgroundColor: "rgba(99, 102, 241, 0.15)",
      fill: true,
      tension: 0.4,

      borderWidth: 3,
      pointRadius: 5,
      pointHoverRadius: 8,
      pointBackgroundColor: "#ffffff",
      pointBorderColor: "#6366f1",
      pointBorderWidth: 3,
      pointHoverBackgroundColor: "#6366f1",
      pointHoverBorderColor: "#ffffff",
      pointHoverBorderWidth: 3
    }]
  },

  options: {
    responsive: true,
    maintainAspectRatio: false,

    animation: {
      duration: 1200,
      easing: "easeOutQuart"
    },

    interaction: {
      intersect: false,
      mode: "index"
    },

    scales: {
      y: {
        beginAtZero: true,
        max: 100,

        ticks: {
          stepSize: 20,
          color: "#64748b",
          font: {
            size: 11,
            weight: "600"
          },
          callback: value => value + "%"
        },

        grid: {
          color: "rgba(148, 163, 184, 0.16)",
          drawBorder: false
        },

        border: {
          display: false
        }
      },

      x: {
        ticks: {
          color: "#475569",
          font: {
            size: 11,
            weight: "600"
          }
        },

        grid: {
          display: false
        },

        border: {
          display: false
        }
      }
    },

    plugins: {
      legend: {
        display: false
      },

      tooltip: {
        backgroundColor: "#1e1b4b",
        titleColor: "#ffffff",
        bodyColor: "#e0e7ff",
        padding: 12,
        cornerRadius: 10,
        displayColors: false,

        callbacks: {
          label: context => `Progress: ${context.raw}%`
        }
      }
    }
  }
});}






function renderTest() {
  const today = new Date();
  const isSunday = today.getDay() === 0;

  const subjectOptions = subjects.map(subject =>
    `<option value="${subject}">${subject}</option>`
  ).join("");

  const scores = getData("pragatiScores", []);
  console.table(scores);
  const validScores = Array.isArray(scores) ? scores : [];

  
  // सभी टेस्ट का हिसाब
  const numericScores = validScores
    .map(item => Number(item.score))
    .filter(score => Number.isFinite(score) && score >= 0);

  const totalTests = validScores.length;

  const totalObtained = validScores.reduce(
    (sum, item) => sum + (Number(item.score) || 0), 0
  );

  const totalOutOf = validScores.reduce(
    (sum, item) => sum + (Number(item.total) || 0), 0
  );

  const averageMarks = totalTests
    ? (totalObtained / totalTests).toFixed(1)
    : 0;

  const bestScore = numericScores.length
    ? Math.max(...numericScores)
    : 0;

  // Subject के अनुसार कुल अंक
  const subjectTotals = {};

  validScores.forEach(item => {
    const subject = item.subject || "अन्य";

    if (!subjectTotals[subject]) {
      subjectTotals[subject] = { score: 0, total: 0, tests: 0 };
    }

    subjectTotals[subject].score += Number(item.score) || 0;
    subjectTotals[subject].total += Number(item.total) || 0;
    subjectTotals[subject].tests++;
  });

  // तारीख के अनुसार Marks समूह
  const dateGroups = {};

  validScores.forEach((item, index) => {
    const date = item.date || "तारीख उपलब्ध नहीं";

    if (!dateGroups[date]) {
      dateGroups[date] = [];
    }

    dateGroups[date].push({ ...item, originalIndex: index });
  });

  // Subject-wise summary
 // Subject-wise summary with percentage
const subjectSummaryHTML = Object.entries(subjectTotals)
  .map(([subject, data]) => {
    const percentage = data.total > 0
      ? ((data.score / data.total) * 100).toFixed(2)
      : "0.00";

    return `
      <div class="saved-mark-item">
        <div class="mark-info">
          <strong>${subject}</strong>
          <small>${data.tests} टेस्ट</small>
        </div>
        <div class="mark-result">
          <strong>${data.score} / ${data.total}</strong>
          <span class="mark-percentage">${percentage}%</span>
        </div>
      </div>
    `;
  }).join("");
// TOP 10 BEST TEST DAYS RANKING

const topDays = Object.entries(dateGroups)
  .map(([date, items]) => {
    const dailyScore = items.reduce(
      (sum, item) => sum + (Number(item.score) || 0), 0
    );

    const dailyTotal = items.reduce(
      (sum, item) => sum + (Number(item.total) || 0), 0
    );

    return {
      date,
      tests: items.length,
      score: dailyScore,
      total: dailyTotal,
      percentage: dailyTotal > 0
        ? (dailyScore / dailyTotal) * 100
        : 0
    };
  })
  .filter(day => day.tests >= 3 && day.total > 0)
  .sort((a, b) => b.percentage - a.percentage)
  .slice(0, 10);
  const topDaysHTML = topDays.length
  ? topDays.map((day, index) => `
      <div class="top-day-rank-item">
        <div class="top-day-rank-number">
          #${index + 1}
        </div>

        <div class="top-day-rank-info">
          <strong>${day.date}</strong>
          <span>${day.tests} Tests | ${day.score} / ${day.total} अंक</span>
        </div>

        <div class="top-day-rank-percent">
          ${day.percentage.toFixed(2)}%
        </div>
      </div>
    `).join("")
  : `<p>अभी 3 या उससे अधिक टेस्ट वाले दिन उपलब्ध नहीं हैं।</p>`;
  // Date-wise history
  const historyHTML = Object.entries(dateGroups)
    .reverse()
    .map(([date, items]) => {

      const bestInDay = [...items].sort(
        (a, b) => Number(b.score) - Number(a.score)
      )[0];

      const dailyScore = items.reduce(
        (sum, item) => sum + (Number(item.score) || 0), 0
      );

      const dailyTotal = items.reduce(
        (sum, item) => sum + (Number(item.total) || 0), 0
      );
const dailyPercentage = dailyTotal > 0
  ? ((dailyScore / dailyTotal) * 100).toFixed(2)
  : "0.00";
      return `
        <details class="date-marks-group" open>
          <summary>
            <strong class="date-heading">
  <i data-lucide="calendar-days"></i>
  <span>${date}</span>
</strong>
            <span>${dailyScore} / ${dailyTotal} अंक (${dailyPercentage}%)</span>
          </summary>

          <p class="best-day-score">
          <i data-lucide="trophy"></i> इस दिन सबसे ज्यादा अंक:
            ${bestInDay.subject} — ${bestInDay.score} अंक
          </p>

          <div class="saved-marks-list">
            ${items.map(item => `
              <div class="saved-mark-item">
                <div class="mark-info">
                  <strong>${item.subject}</strong>
                  <p>${item.type === "weekly" ? "Weekly Test" : "Regular Test"}</p>
                </div>

                <div class="mark-result">
                  <strong>${item.score} / ${item.total ?? "—"}</strong>
                  <span class="mark-percentage">
                    ${item.percentage !== undefined
                      ? item.percentage + "%"
                      : "पुराना रिकॉर्ड"}
                  </span>

                  <button class="delete-mark"
                    data-index="${item.originalIndex}">
                    <i data-lucide="trash-2"></i>
                    Delete
                  </button>
                </div>
              </div>
            `).join("")}
          </div>
        </details>
      `;
    }).join("");


  const pageContent = `
    <div class="test-dashboard">

      <div class="test-welcome">
        <div>
          <span>YOUR EXAM PERFORMANCE</span>
          <h2>Test & Marks Dashboard</h2>
          <p>अपने टेस्ट के अंक रिकॉर्ड करें और अपनी प्रगति देखें।</p>
        </div>

        <div class="test-welcome-icon">
          <i data-lucide="graduation-cap"></i>
        </div>
      </div>

      <div class="test-stats-grid">

        <div class="test-stat-card">
          <div class="test-stat-icon">
            <i data-lucide="clipboard-list"></i>
          </div>
          <div>
            <p>Total Tests</p>
            <h3>${totalTests}</h3>
          </div>
        </div>

        <div class="test-stat-card">
          <div class="test-stat-icon">
            <i data-lucide="chart-no-axes-column-increasing"></i>
          </div>
          <div>
            <p>Average Marks</p>
            <h3>${averageMarks}</h3>
          </div>
        </div>

        <div class="test-stat-card">
          <div class="test-stat-icon">
            <i data-lucide="trophy"></i>
          </div>
          <div>
            <p>Best Score</p>
            <h3>${bestScore}</h3>
          </div>
        </div>

      </div>
<div class="test-tools-layout">
  <div class="test-entry-column">
      <div class="test-entry-card">

        <div class="test-section-heading">
          <div>
            <h3>नया टेस्ट रिकॉर्ड करें</h3>
            <p>अपने टेस्ट के अंक यहाँ दर्ज करें।</p>
          </div>
          <i data-lucide="file-pen-line"></i>
        </div>

        <div class="test-form">

          <label>Subject चुनें</label>
          <select id="testSubject">
            <option value="">-- Subject चुनें --</option>
            ${subjectOptions}
          </select>

          <label>सामान्य टेस्ट के प्राप्त अंक</label>
          <input
            type="number"
            id="testScore"
            min="0"
            step="any"
            placeholder="अपने प्राप्त अंक लिखें"
          >
<label>सामान्य टेस्ट के कुल अंक</label>
<input
  type="number"
  id="testTotal"
  min="0.01"
  step="any"
  placeholder="टेस्ट कितने अंकों का था?"
>
          <button id="saveTest">
            <i data-lucide="save"></i>
            स्कोर सेव करें
          </button>

          <p id="testMessage"></p>

          ${isSunday ? `
            <div class="weekly-test-section">
              <h3>Weekly Test Marks</h3>
              <p>आज रविवार है। साप्ताहिक टेस्ट के अंक दर्ज करें।</p>
              <label>Weekly Test का Subject चुनें</label>
<select id="weeklySubject">
  <option value="">-- Subject चुनें --</option>
  ${subjectOptions}
</select>

              <label>साप्ताहिक टेस्ट के प्राप्त अंक</label>
              <input
                type="number"
                id="weeklyScore"
                min="0"
                step="any"
                placeholder="Weekly प्राप्त अंक"
              >
<label>साप्ताहिक टेस्ट के कुल अंक</label>
<input
  type="number"
  id="weeklyTotal"
  min="0.01"
  step="any"
  placeholder="Weekly टेस्ट कितने अंकों का था?"
>
              <button id="saveWeeklyTest">
                <i data-lucide="calendar-check"></i>
                Weekly Marks सेव करें
              </button>

              <p id="weeklyMessage"></p>
            </div>
          ` : ""}

              </div>
      </div>
  </div>

  <div class="top-ranking-column">
    <button class="top-ranking-toggle-btn" id="toggleTopRanking">
  <i data-lucide="trophy"></i>
  <span>Top 10 Best Test Days</span>
  <i data-lucide="chevron-down"></i>
</button>

<div class="top-days-ranking-card" id="topDaysRanking" style="display: none;">

  <div class="test-section-heading">
    <div>
      <h3 class="top-ranking-title">
  <i data-lucide="trophy"></i>
  <span>Top 10 Best Test Days</span>
</h3>
      <p>कम से कम 3 टेस्ट वाले सबसे अच्छे दिन</p>
    </div>
    <i data-lucide="trophy"></i>
  </div>

   <div class="top-days-ranking-list">
    ${topDaysHTML}
  </div>

</div>
  </div>
</div>

<div class="marks-history-card">

  <div class="test-section-heading">
    <div>
      <h3>Saved Marks History</h3>
      <p>तुम्हारे सभी सेव किए हुए टेस्ट के रिकॉर्ड।</p>
    </div>
<i data-lucide="chart-no-axes-combined"></i>
  </div>

 <div class="marks-total-summary">
  <span class="marks-total-percentage">
    ${totalOutOf > 0
      ? ((totalObtained / totalOutOf) * 100).toFixed(2)
      : "0.00"}%
  </span>

  <h4>कुल प्राप्त अंक</h4>
  <h2>${totalObtained} / ${totalOutOf}</h2>
  <p>सभी विषयों और टेस्ट का कुल हिसाब</p>
</div>

  <div class="subject-marks-summary">
    <h4>विषयवार कुल अंक</h4>
    ${subjectSummaryHTML || "<p>अभी कोई रिकॉर्ड नहीं है।</p>"}
  </div>

  <details class="all-marks-history">
   <summary>
  <i data-lucide="calendar-days"></i>
  तारीख के अनुसार पूरी Marks History देखें
</summary>
    <div class="saved-marks-list">
      ${historyHTML || "<p>अभी कोई रिकॉर्ड नहीं है।</p>"}
    </div>
  </details>

</div>


    </div>
  `;

renderSimplePage('<i data-lucide="notebook-tabs"></i> Test & Marks', pageContent);

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  function saveScore(scoreId, totalId, messageId, type, subjectId) {
  const subject = document.getElementById(subjectId).value;
  const score = Number(document.getElementById(scoreId).value);
  const total = Number(document.getElementById(totalId).value);
  const message = document.getElementById(messageId);

  if (!subject) {
    message.textContent = "पहले Subject चुनें।";
    return;
  }

  if (
    document.getElementById(scoreId).value === "" ||
    document.getElementById(totalId).value === "" ||
    !Number.isFinite(score) ||
    !Number.isFinite(total) ||
    total <= 0 ||
    score < 0 ||
    score > total
  ) {
    message.textContent = "सही अंक डालें। प्राप्त अंक कुल अंकों से अधिक नहीं हो सकते।";
    return;
  }

  const savedScores = getData("pragatiScores", []);
  const safeScores = Array.isArray(savedScores) ? savedScores : [];

  safeScores.push({
    subject,
    score,
    total,
    percentage: Number(((score / total) * 100).toFixed(2)),
    type,
    date: today.toLocaleDateString("hi-IN")
  });

  saveData("pragatiScores", safeScores);
  renderTest();
}

// यहाँ Event Listener का कोड लगाना है

  document.getElementById("saveTest").addEventListener("click", () => {
    saveScore("testScore", "testTotal", "testMessage", "regular", "testSubject");
  });

  const weeklyButton = document.getElementById("saveWeeklyTest");

    if (weeklyButton) {
    weeklyButton.addEventListener("click", () => {
      saveScore("weeklyScore", "weeklyTotal", "weeklyMessage", "weekly", "weeklySubject");
    });
  }

  // Top 10 Ranking Toggle Event

const rankingButton = document.getElementById("toggleTopRanking");
const rankingContent = document.getElementById("topDaysRanking");

if (rankingButton && rankingContent) {
  rankingButton.addEventListener("click", () => {

    const isHidden = rankingContent.style.display === "none";

    rankingContent.style.display = isHidden ? "block" : "none";

    const arrow = rankingButton.querySelector(
      '[data-lucide="chevron-down"], [data-lucide="chevron-up"]'
    );

    if (arrow) {
      arrow.setAttribute(
        "data-lucide",
        isHidden ? "chevron-up" : "chevron-down"
      );
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }

  });
}
// Saved Marks Delete Event
document.querySelectorAll(".delete-mark").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);

    if (!confirm("क्या आप यह टेस्ट रिकॉर्ड हटाना चाहते हैं?")) {
      return;
    }

    const savedScores = getData("pragatiScores", []);

    if (!Array.isArray(savedScores) || index < 0 || index >= savedScores.length) {
      return;
    }

    savedScores.splice(index, 1);

    saveData("pragatiScores", savedScores);

    renderTest();
  });
});
}// renderTest() समाप्त


// Daily Life Routine Progress Storage

const DAILY_LIFE_PROGRESS_KEY = "pragatiDailyLifeProgressV1";

function getDailyLifeProgress() {
  return JSON.parse(
    localStorage.getItem(DAILY_LIFE_PROGRESS_KEY) || "{}"
  );
}

function toggleDailyLifeActivity(date, index, checked) {
  const progress = getDailyLifeProgress();

  if (!progress[date]) {
    progress[date] = {};
  }

  progress[date][index] = checked;

  localStorage.setItem(
    DAILY_LIFE_PROGRESS_KEY,
    JSON.stringify(progress)
  );

  renderDailySchedule();
}

const pages = {
  home: renderHome,
  subjects: renderSubjects,
  chapters: renderChapters,
  timetable: renderTimetable,
  "daily-schedule": renderDailySchedule,
  tasks: renderTasks,
  progress: renderProgress,
  test: renderTest
};

if (pages[currentPage]) {
  pages[currentPage]();
 if (typeof lucide !== "undefined") {
  lucide.createIcons();
}
}

function selectDailyScheduleDate(date) {
  selectedDailyScheduleDate = date;
  renderDailySchedule();
}



function renderDailySchedule() {
  const today = getSmartToday();

  const dates = Array.from({ length: 7 }, (_, index) =>
    addSmartDays(today, index)
  );

  const selectedDate = selectedDailyScheduleDate;
  const dateObj = new Date(selectedDate + "T00:00:00");
  const isSunday = dateObj.getDay() === 0;
  const isToday = selectedDate === today;

  // सोमवार से शनिवार का Routine
  
  const schoolRoutine = [
    ["7:20 AM", "8:35 AM", "Maths", "calculator"],
    ["8:35 AM", "8:50 AM", "Maths Test", "clipboard-check"],

    ["5:30 PM", "6:30 PM", "Physics", "atom"],
    ["6:30 PM", "6:40 PM", "Physics Test", "clipboard-check"],

    ["6:40 PM", "7:40 PM", "Chemistry", "flask-conical"],
    ["7:40 PM", "7:50 PM", "Chemistry Test", "clipboard-check"],

    ["7:50 PM", "8:20 PM", "English", "book-open"],
    ["8:20 PM", "8:30 PM", "English Test", "clipboard-check"],

    ["8:30 PM", "9:00 PM", "English Grammar", "file-pen-line"],
    ["9:00 PM", "9:10 PM", "Grammar Test", "clipboard-check"],

    ["9:10 PM", "9:40 PM", "IT Part A / Part B", "laptop"],
    ["9:40 PM", "9:50 PM", "IT Test", "clipboard-check"]
  ];

  

  // रविवार का Routine
 const sundayRoutine = [
  ["7:20 AM", "8:20 AM", "Maths Revision", "calculator"],
  ["8:20 AM", "8:35 AM", "Maths Test", "clipboard-check"],

  ["8:35 AM", "9:35 AM", "Physics Revision", "atom"],
  ["9:35 AM", "9:50 AM", "Physics Test", "clipboard-check"],

  ["9:50 AM", "10:50 AM", "Chemistry Revision", "flask-conical"],
  ["10:50 AM", "11:05 AM", "Chemistry Test", "clipboard-check"],

  ["11:05 AM", "11:35 AM", "English", "book-open"],
  ["11:35 AM", "11:45 AM", "English Test", "clipboard-check"],

  ["11:45 AM", "12:15 PM", "English Grammar", "file-pen-line"],
  ["12:15 PM", "12:25 PM", "Grammar Test", "clipboard-check"],

  ["3:30 PM", "4:15 PM", "IT Part A / Part B", "laptop"],
  ["4:15 PM", "4:30 PM", "IT Test", "clipboard-check"],

  ["6:00 PM", "7:00 PM", "Weekly Revision", "book-open"],
  ["9:00 PM", "9:30 PM", "Weekly Test और Checking", "clipboard-check"]
];

  const routine = isSunday ? sundayRoutine : schoolRoutine;
  const progress = getDailyLifeProgress();

  const dateOptions = dates.map(date => {
    const d = new Date(date + "T00:00:00");

    const dayName = d.toLocaleDateString("hi-IN", {
      weekday: "short"
    });

    const monthName = d.toLocaleDateString("hi-IN", {
      month: "short"
    });

    return `
      <button
        class="daily-date-option ${date === selectedDate ? "active" : ""} ${date === today ? "today" : ""}"
        onclick="selectDailyScheduleDate('${date}')"
      >
        <span>${date === today ? "आज" : dayName}</span>
        <strong>${d.getDate()}</strong>
        <small>${monthName}</small>
      </button>
    `;
  }).join("");

  const selectedDateText = formatSmartDate(selectedDate);

  
const routineContent = routine.map((item, index) => {
  const isCompleted = progress[selectedDate]?.[index] === true;

  return `
    <div class="daily-routine-item ${isCompleted ? "completed" : ""}">

      <div class="daily-routine-icon icon-${item[3] || "default"}">
        <i data-lucide="${item[3] || "book-open"}"></i>
      </div>

      <div class="daily-routine-info">
        <strong>${item[2]}</strong>
        <small>${item[0]} – ${item[1]}</small>
      </div>

      <div class="daily-routine-time">
        ${item[0]} – ${item[1]}
      </div>

      <label class="daily-routine-check">
        <input
          type="checkbox"
          ${isCompleted ? "checked" : ""}
          onchange="toggleDailyLifeActivity('${selectedDate}', ${index}, this.checked)"
        >
        <span>Done</span>
      </label>

    </div>
  `;
}).join("");




const completedCount = routine.filter(
  (item, index) => progress[selectedDate]?.[index] === true
).length;

const totalCount = routine.length;

const progressPercent = totalCount
  ? Math.round((completedCount / totalCount) * 100)
  : 0;

  const content = `
    <div class="daily-schedule-page">

      <div class="daily-schedule-heading">

<div class="daily-life-progress">

  <div class="daily-life-progress-heading">
    <div>
      <strong>Daily Routine Progress</strong>
      <p>आज की दिनचर्या का लक्ष्य</p>
    </div>

    <strong>${progressPercent}%</strong>
  </div>

  <div class="daily-life-progress-track">
    <div
      class="daily-life-progress-fill"
      style="width: ${progressPercent}%"
    ></div>
  </div>

  <small>${completedCount} / ${totalCount} Activities Completed</small>

</div>

        <div>
          <h2>My Daily Life Routine</h2>
          <p>सुबह उठने से रात सोने तक की पूरी दिनचर्या</p>
        </div>
      </div>

      <div class="daily-date-panel">
        <h3>अपना दिन चुनें</h3>
        <div class="daily-date-selector">
          ${dateOptions}
        </div>
      </div>

      <div class="daily-selected-heading">
        <div>
          <small>SELECTED DAY</small>
          <h2>${selectedDateText}</h2>
        </div>
        <span>${isSunday ? "Sunday Holiday" : "School Day"}</span>
      </div>

      <div class="daily-schedule-content">
        <div class="daily-schedule-subject" style="grid-column: 1 / -1;">
          <div class="daily-subject-heading">
            <h3 class="daily-routine-title">
  <i data-lucide="${isSunday ? "sprout" : "list-checks"}"></i>
  <span>${isSunday ? "रविवार की दिनचर्या" : "रोज़ की दिनचर्या"}</span>
</h3>
            <span>${routine.length} Activities</span>
          </div>

          <div class="daily-subject-topics">
            ${routineContent}
          </div>
        </div>
      </div>

    </div>
  `;

 renderSimplePage("Daily Life Routine", content);

if (typeof lucide !== "undefined") {
  lucide.createIcons();
}
}

