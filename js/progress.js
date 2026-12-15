
function getSavedData(key, fallback = {}) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// हर तारीख का डेटा अलग सेव होगा
function getDayKey(date) {
  return date || getToday();
}

// काम सेव करना
function saveTaskProgress(date, subject, taskIndex, checked) {
  const data = getSavedData("pragatiTasks");
  const key = getDayKey(date);

  if (!data[key]) data[key] = {};
  if (!data[key][subject]) data[key][subject] = {};

  data[key][subject][taskIndex] = checked;
  saveData("pragatiTasks", data);
}

// किसी भी तारीख के काम देखना
function getTaskProgress(date, subject, taskIndex) {
  const data = getSavedData("pragatiTasks");
  const key = getDayKey(date);

  return Boolean(data[key]?.[subject]?.[taskIndex]);
}

// टेस्ट के अंक सेव करना
function saveTestScore(date, subject, score) {
  const data = getSavedData("pragatiScores");
  const key = getDayKey(date);

  if (!data[key]) data[key] = {};
  data[key][subject] = score;

  saveData("pragatiScores", data);
}

// किसी भी तारीख के टेस्ट अंक देखना
function getTestScores(date) {
  const data = getSavedData("pragatiScores");
  return data[getDayKey(date)] || {};
}
