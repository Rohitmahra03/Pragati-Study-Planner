
function createSchoolDay(firstSubject, secondSubject) {
  return [
    ["6:30–6:40", "उठना और फ्रेश होना"],
    ["6:40–7:00", "योग और हल्का व्यायाम"],
    ["7:00–7:20", "नहाना और पढ़ाई की तैयारी"],
    ["7:20–8:20", "Maths"],
    ["8:20–8:35", "Maths टेस्ट"],
    ["8:35–8:50", "ब्रेक"],
    ["8:50–9:20", "English"],
    ["9:20–9:40", "Maths का रिवीजन"],
    ["9:40–10:00", "स्कूल जाने की तैयारी"],
    ["10:00–5:00", "स्कूल"],
    ["5:00–5:30", "आराम और खेल"],
    ["5:30–6:30", firstSubject],
    ["6:30–6:45", firstSubject + " टेस्ट"],
    ["6:45–7:00", "ब्रेक"],
    ["7:00–8:00", secondSubject],
    ["8:00–8:15", secondSubject + " टेस्ट"],
    ["8:15–8:45", "रात का खाना"],
    ["8:45–9:15", "English रिवीजन"],
    ["9:15–9:45", "IT / आज की पढ़ाई का रिवीजन"],
    ["9:45–10:00", "अगले दिन की तैयारी और सोने की तैयारी"],
    ["10:00", "सोना"]
  ];
}

const timetable = {
  // रविवार
  0: [
    ["6:30–6:40", "उठना और फ्रेश होना"],
    ["6:40–7:00", "योग और हल्का व्यायाम"],
    ["7:00–7:20", "नहाना और तैयारी"],
    ["7:20–8:20", "Maths रिवीजन"],
    ["8:20–8:35", "Maths टेस्ट"],
    ["8:35–8:50", "ब्रेक"],
    ["8:50–9:20", "English"],
    ["9:20–10:00", "आराम और व्यक्तिगत काम"],
    ["10:00–11:00", "Physics रिवीजन"],
    ["11:00–12:00", "Chemistry रिवीजन"],
    ["12:00–1:00", "आराम"],
    ["1:00–3:00", "परिवार और मनोरंजन का समय"],
    ["3:00–4:00", "साप्ताहिक टेस्ट"],
    ["4:00–5:00", "टेस्ट चेक करना और गलतियाँ सुधारना"],
    ["5:00–5:30", "खेल और आराम"],
    ["5:30–6:30", "Physics"],
    ["6:30–6:45", "Physics टेस्ट"],
    ["6:45–7:00", "ब्रेक"],
    ["7:00–8:00", "Chemistry"],
    ["8:00–8:15", "Chemistry टेस्ट"],
    ["8:15–8:45", "रात का खाना"],
    ["8:45–9:15", "English रिवीजन"],
    ["9:15–9:45", "अगले सप्ताह की योजना"],
    ["9:45–10:00", "सोने की तैयारी"],
    ["10:00", "सोना"]
  ],

  // सोमवार
  1: createSchoolDay("Physics", "Chemistry"),

  // मंगलवार
  2: createSchoolDay("Chemistry", "Physics"),

  // बुधवार
  3: createSchoolDay("Chemistry", "Physics"),

  // गुरुवार
  4: createSchoolDay("Physics", "Chemistry"),

  // शुक्रवार
  5: createSchoolDay("Physics", "Chemistry"),

  // शनिवार
  6: createSchoolDay("Chemistry", "Physics")
};

// ===================================
// PRAGATI SMART ADAPTIVE ROUTINE
// ===================================

const SMART_ROUTINE_KEY = "pragatiSmartRoutineV3";

// आज की तारीख YYYY-MM-DD में
function getSmartToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const date = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${date}`;
}

// LocalStorage से Routine Data लेना
function getSmartRoutineData() {
  try {
    const data = JSON.parse(
      localStorage.getItem(SMART_ROUTINE_KEY) || "{}"
    );

    if (!data.startDate) {
      data.startDate = getSmartToday();
    }

    if (!data.records) {
      data.records = {};
    }

    return data;
  } catch (error) {
    return {
      startDate: getSmartToday(),
      records: {}
    };
  }
}

// Routine Data सेव करना
function saveSmartRoutineData(data) {
  localStorage.setItem(
    SMART_ROUTINE_KEY,
    JSON.stringify(data)
  );
}
// Chapters Page पर Topic tick बदलने पर आगे का Routine अपडेट करना
function invalidateSmartRoutine() {
  const data = getSmartRoutineData();
  const today = getSmartToday();

  Object.keys(data.records).forEach(date => {
    if (date >= today) {
      delete data.records[date];
    }
  });

  saveSmartRoutineData(data);
}

function isEnglishChapterCompleted(chapterIndex) {
  const dailyData = getChapterDailyData();
  const today = getTodayDateKey();

  const dates = Object.keys(dailyData)
    .filter(date => date <= today)
    .sort()
    .reverse();

  for (const date of dates) {
    const status =
      dailyData[date]?.English?.[chapterIndex]?.__chapterDone;

    if (typeof status === "boolean") {
      return status;
    }
  }

  return false;
}

// Chapters Page से पूरे किए गए Topics की पहचान

function migrateEnglishRoutineToOnePerDay(data) {
  const today = getSmartToday();

  if (data.englishDailyLimitVersion === 1) return;

  const previousDate = addSmartDays(today, -1);
  const previous = data.records[previousDate];

  if (previous?.English) {
    const tasks = previous.English.tasks || [];
    const firstPending = tasks.find(task => !task.done);

    if (firstPending) {
      previous.English.tasks = [
        ...tasks.filter(
          task => task.done &&
          task.topicIndex < firstPending.topicIndex
        ),
        firstPending
      ];

      previous.English.nextIndex =
        firstPending.topicIndex + 1;
    }
  }

  Object.keys(data.records).forEach(date => {
    if (date >= today && data.records[date].English) {
      delete data.records[date].English;
    }
  });

  data.englishDailyLimitVersion = 1;

  saveSmartRoutineData(data);
}
// Subject के सभी Topics की सूची बनाना
function getSmartTopics(subject) {
  if (
    typeof chapterTopics !== "undefined" &&
    chapterTopics[subject]?.length
  ) {
    const chapters = chapterTopics[subject];

    // Chemistry के पहले 4 Chapters छोड़ना
    if (subject === "Chemistry") {
      return chapters.slice(4).flat();
    }

    return chapters.flat();
  }

  if (
    typeof chapterPlan !== "undefined" &&
    chapterPlan[subject]?.length
  ) {
    if (subject === "Chemistry") {
      return chapterPlan[subject].slice(4);
    }

    return chapterPlan[subject];
  }

  return [];
}

function isSmartTopicCompleted(subject, topicIndex) {

  if (subject === "English") {
  return isEnglishChapterCompleted(topicIndex);
}
  const savedTopics = getData("pragatiTopics", {});
  const chapters = chapterTopics[subject] || [];

  const startChapter = subject === "Chemistry" ? 4 : 0;
  let flatIndex = 0;

  for (let chapterIndex = startChapter; chapterIndex < chapters.length; chapterIndex++) {
    const topics = chapters[chapterIndex] || [];

    for (let i = 0; i < topics.length; i++) {
      if (flatIndex === topicIndex) {
        return Boolean(savedTopics[subject]?.[chapterIndex]?.[i]);
      }

      flatIndex++;
    }
  }

  return false;
}


// तारीख में एक दिन जोड़ना
function addSmartDays(dateKey, daysToAdd) {
  const [year, month, day] = dateKey.split("-").map(Number);

  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + daysToAdd);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}
function getCompletedSmartTopicCount(subject) {

  if (subject === "English") {
    let count = 0;
    const chapters = chapterPlan.English || [];

    for (let i = 0; i < chapters.length; i++) {
      if (isEnglishChapterCompleted(i)) {
        count++;
      } else {
        break;
      }
    }

    return count;
  }

  const savedTopics = getData("pragatiTopics", {});
  const chapters = chapterTopics[subject] || [];

  let completedCount = 0;
  const startChapter = subject === "Chemistry" ? 4 : 0;

  for (
    let chapterIndex = startChapter;
    chapterIndex < chapters.length;
    chapterIndex++
  ) {
    const topics = chapters[chapterIndex] || [];

    for (let topicIndex = 0; topicIndex < topics.length; topicIndex++) {
      if (savedTopics[subject]?.[chapterIndex]?.[topicIndex]) {
        completedCount++;
      } else {
        return completedCount;
      }
    }
  }

  return completedCount;
}
// किसी तारीख का Routine बनाना

function getSmartRoutineForDate(dateKey) {
  const data = getSmartRoutineData();

  migrateEnglishRoutineToOnePerDay(data);

  // सभी पुराने Tasks की Duration और Part ठीक करें
  Object.keys(data.records).forEach(date => {
    const record = data.records[date];

    subjects.forEach(subject => {
      const subjectRecord = record[subject];

      if (subjectRecord && Array.isArray(subjectRecord.tasks)) {
        subjectRecord.tasks.forEach(task => {
          task.duration = 1;
          task.part = 1;
        });
      }
    });
  });

  if (dateKey < data.startDate) {
    return null;
  }

  let currentDate = data.startDate;

  while (currentDate <= dateKey) {

    if (!data.records[currentDate]) {
      data.records[currentDate] = {};
    }

    const dailyRecord = data.records[currentDate];

    const previousDate = addSmartDays(currentDate, -1);
    const previousRecord = data.records[previousDate] || {};

    subjects.forEach(subject => {

      // पहले से मौजूद Subject का रिकॉर्ड सुरक्षित रखें
      if (dailyRecord[subject]) return;

      // IT Part B की शर्त
      if (subject === "IT Part B") {
        const partA = previousRecord["IT Part A"];
        const partATopics = getSmartTopics("IT Part A");

        const partACompleted =
          partA &&
          partA.nextIndex >= partATopics.length &&
          (partA.tasks || []).every(task => task.done);

        if (!partACompleted) {
          dailyRecord[subject] = {
            tasks: [],
            nextIndex: 0
          };
          return;
        }
      }

      const previous = previousRecord[subject];

      let nextIndex = previous?.nextIndex ?? 0;

      const completedCount =
        getCompletedSmartTopicCount(subject);

      nextIndex = Math.max(nextIndex, completedCount);

      const carry = [];

      (previous?.tasks || []).forEach(task => {
        if (
          !task.done &&
          !(
            subject === "English" &&
            isSmartTopicCompleted("English", task.topicIndex)
          )
        ) {
          carry.push({
            ...task,
            duration: 1,
            part: 1,
            done: false
          });
        }
      });

      const tasks = [...carry];

      const topics = getSmartTopics(subject);

      const dailyLimit = subject === "English" ? 1 : 3;

      while (tasks.length < dailyLimit) {

        while (
          nextIndex < topics.length &&
          isSmartTopicCompleted(subject, nextIndex)
        ) {
          nextIndex++;
        }

        if (nextIndex >= topics.length) break;

        const topic = topics[nextIndex];

        tasks.push({
          topic,
          topicIndex: nextIndex,
          part: 1,
          duration: 1,
          done: false
        });

        nextIndex++;
      }

      dailyRecord[subject] = {
        tasks,
        nextIndex
      };
    });

    currentDate = addSmartDays(currentDate, 1);
  }

  saveSmartRoutineData(data);

  return data.records[dateKey];
}


function isUnifiedSmartTaskDone(subject, task) {
    // English Chapter Sync
  if (subject === "English") {
    return isEnglishChapterCompleted(task.topicIndex);
  }
  // लंबे Topic का अधूरा भाग भी दिखाएँ
  if (
    task.done === true &&
    task.part < task.duration
  ) {
    return true;
  }

  const chapters = chapterTopics[subject] || [];
  const startChapter = subject === "Chemistry" ? 4 : 0;

  let flatIndex = 0;
  let topicId = null;

  for (
    let chapterIndex = startChapter;
    chapterIndex < chapters.length;
    chapterIndex++
  ) {
    const topics = chapters[chapterIndex] || [];

    if (
      task.topicIndex >= flatIndex &&
      task.topicIndex < flatIndex + topics.length
    ) {
      const topicIndex = task.topicIndex - flatIndex;
      topicId = `${subject}_${chapterIndex}_${topicIndex}`;
      break;
    }

    flatIndex += topics.length;
  }

  if (!topicId) return false;

  const unified = getData("pragatiUnifiedTopicProgress", {});

  return unified[topicId]?.done === true;
}

  
// Topic पूरा या अधूरा Mark करना


function toggleSmartRoutineTopic(subject, taskIndex, checked) {
  const today = getSmartToday();

  const data = getSmartRoutineData();
  const record = getSmartRoutineForDate(today);

  if (!record || !record[subject]) return;

  const task = record[subject].tasks[taskIndex];
  if (!task) return;

  task.done = checked;
  // English Chapter Progress को Sync करें
if (subject === "English") {
  const today = getTodayDateKey();
  const chapterData = getChapterDailyData();

  if (!chapterData[today]) chapterData[today] = {};
  if (!chapterData[today].English) {
    chapterData[today].English = {};
  }

  const chapterIndex = task.topicIndex;

  if (!chapterData[today].English[chapterIndex]) {
    chapterData[today].English[chapterIndex] = {};
  }

  chapterData[today].English[chapterIndex].__chapterDone = checked;

  localStorage.setItem(
    "pragatiChapterDailyProgress",
    JSON.stringify(chapterData)
  );
}
  data.records[today] = record;

  // Shared Progress में topic की पहचान
  const topics = chapterTopics[subject] || [];
  const startChapter = subject === "Chemistry" ? 4 : 0;

  let flatIndex = 0;
  let topicId = null;

  for (
    let chapterIndex = startChapter;
    chapterIndex < topics.length;
    chapterIndex++
  ) {
    const chapter = topics[chapterIndex] || [];

    if (
      task.topicIndex >= flatIndex &&
      task.topicIndex < flatIndex + chapter.length
    ) {
      const topicIndex = task.topicIndex - flatIndex;
      topicId = `${subject}_${chapterIndex}_${topicIndex}`;
      break;
    }

    flatIndex += chapter.length;
  }

  // Shared Progress save
  if (topicId) {
    const unified = getData("pragatiUnifiedTopicProgress", {});

    unified[topicId] = {
      subject,
      topicId,
      done: checked
    };

    saveData("pragatiUnifiedTopicProgress", unified);
  }

  // भविष्य के Routine हटाएँ
  Object.keys(data.records).forEach(date => {
    if (date > today) {
      delete data.records[date];
    }
  });

  saveSmartRoutineData(data);

  // केवल वर्तमान Page को render करें
  if (document.body.dataset.page === "tasks") {
    renderTasks();
  } else if (document.body.dataset.page === "timetable") {
    renderTimetable();
  }

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}



// तारीख को हिन्दी में दिखाना
function formatSmartDate(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("hi-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}
// SMART TOPIC DURATION ESTIMATOR
function getSmartTopicDuration(topic) {
  
  return 1;
}


// ===================================
// SMART SYLLABUS COMPLETION ESTIMATOR
// ===================================

function getSmartEstimatedDays(subject) {
  const topics = getSmartTopics(subject);

  if (!topics.length) return 0;

  const today = getSmartToday();
  const routine = getSmartRoutineForDate(today);

  const current = routine?.[subject] || {
    tasks: [],
    nextIndex: 0
  };

  let nextIndex = current.nextIndex ?? 0;
  let tasks = [];

  // आज के अधूरे और बड़े Topics को आगे बढ़ाना
  (current.tasks || []).forEach(task => {
    if (!task.done) {
      tasks.push({ ...task, done: false });
    } else if (
      task.duration > 1 &&
      task.part < task.duration
    ) {
      tasks.push({
        ...task,
        part: task.part + 1,
        done: false
      });
    }
  });

  let days = 0;

  // आने वाले दिनों का अनुमान लगाना
  while (
    (tasks.length > 0 || nextIndex < topics.length) &&
    days < 1000
  ) {
    const hasLargeTopic = tasks.some(
      task => task.duration > 1
    );

    if (!hasLargeTopic) {
      while (tasks.length < 3 && nextIndex < topics.length) {
        const topic = topics[nextIndex];
       const duration = 1;

        tasks.push({
          topic,
          topicIndex: nextIndex,
          part: 1,
          duration,
          done: false
        });

        nextIndex++;

        if (duration > 1) break;
      }
    }

    if (!tasks.length) break;

    days++;

    // मानकर चलना कि उस दिन के Tasks पूरे हो गए
    tasks = tasks
      .filter(task =>
        task.duration > 1 &&
        task.part < task.duration
      )
      .map(task => ({
        ...task,
        part: task.part + 1,
        done: false
      }));
  }

  return days;
}

// सभी Subjects के लिए कुल अनुमान
function getSmartTotalEstimatedDays() {
  return Math.max(
    0,
    ...subjects.map(subject =>
      getSmartEstimatedDays(subject)
    )
  );
}
