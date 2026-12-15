
const studyTasks = {
  Maths: [
    "आज का नया टॉपिक पढ़ना",
    "10 सवाल हल करना",
    "आज का टेस्ट देना"
  ],

  Physics: [
    "आज का टॉपिक समझना",
    "5 न्यूमेरिकल हल करना",
    "सूत्रों का रिवीजन करना"
  ],

  Chemistry: [
    "आज का टॉपिक पढ़ना",
    "रासायनिक समीकरणों का अभ्यास",
    "आज का टेस्ट देना"
  ],

  English: [
    "एक पाठ पढ़ना",
    "प्रश्न-उत्तर लिखना",
    "आज का टेस्ट देना"
  ],

  "English Grammar": [
    "आज का Grammar टॉपिक पढ़ना",
    "10 वाक्यों का अभ्यास करना",
    "Grammar टेस्ट देना"
  ],

  "IT Part A": [
    "आज का टॉपिक पढ़ना",
    "महत्वपूर्ण प्रश्न याद करना",
    "टॉपिक का रिवीजन करना"
  ],

  "IT Part B": [
    "आज का टॉपिक पढ़ना",
    "प्रोग्रामिंग का अभ्यास करना",
    "महत्वपूर्ण प्रश्न हल करना"
  ]
};

// TASK COMPLETION SYSTEM
function getTaskStatus() {
  return JSON.parse(localStorage.getItem("pragatiTaskStatus") || "{}");
}

function saveTaskStatus(status) {
  localStorage.setItem("pragatiTaskStatus", JSON.stringify(status));
}
