
const subjects = [
  "Maths",
  "Physics",
  "Chemistry",
  "English",
  "English Grammar",
  "IT Part A",
  "IT Part B"
];

const days = [
  "रविवार",
  "सोमवार",
  "मंगलवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार"
];

const topicPlan = {
  0: {
    Maths: "पूरे सप्ताह का रिवीजन और टेस्ट",
    Physics: "सप्ताह के सूत्रों का रिवीजन",
    Chemistry: "ऊष्मागतिकी – साप्ताहिक रिवीजन और टेस्ट",
    English: "पाठ और कविता का रिवीजन",
    "English Grammar": "Grammar का साप्ताहिक रिवीजन",
    "IT Part A": "Employability Skills का रिवीजन",
    "IT Part B": "Computer और Programming का रिवीजन"
  },

  1: {
    Maths: "समुच्चय का परिचय और निरूपण",
    Physics: "मात्रक और मापन",
    Chemistry: "ऊष्मागतिकी – परिचय और मूल शब्द",
    English: "Hornbill का नया पाठ पढ़ना",
    "English Grammar": "Tenses — काल",
    "IT Part A": "Communication Skills का परिचय",
    "IT Part B": "Computer Organization का परिचय"
  },

  2: {
    Maths: "समुच्चय के प्रकार और उपसमुच्चय",
    Physics: "सरल रेखा में गति",
    Chemistry: "ऊष्मागतिकी – तंत्र और परिवेश",
    English: "पाठ के प्रश्न-उत्तर",
    "English Grammar": "Modals — सहायक क्रियाएँ",
    "IT Part A": "Verbal और Non-verbal Communication",
    "IT Part B": "Networking और Internet"
  },

  3: {
    Maths: "घात समुच्चय और सार्वत्रिक समुच्चय",
    Physics: "समतल में गति",
    Chemistry: "ऊष्मागतिकी – आंतरिक ऊर्जा",
    English: "Grammar और Writing अभ्यास",
    "English Grammar": "Voice — वाच्य",
    "IT Part A": "Self Management Skills",
    "IT Part B": "Office Automation Tools"
  },

  4: {
    Maths: "समुच्चयों की संक्रियाएँ",
    Physics: "गति के नियम",
    Chemistry: "ऊष्मागतिकी – ऊष्मा और कार्य",
    English: "कविता पढ़ना और उसका अर्थ समझना",
    "English Grammar": "Narration — कथन परिवर्तन",
    "IT Part A": "ICT Skills",
    "IT Part B": "RDBMS — Database"
  },

  5: {
    Maths: "वेन आरेख और मिश्रित प्रश्न",
    Physics: "कार्य, ऊर्जा और शक्ति",
  Chemistry: "ऊष्मागतिकी – ऊष्मागतिकी का प्रथम नियम",
    English: "पाठ का लिखित अभ्यास",
    "English Grammar": "Determiners, Articles और Prepositions",
    "IT Part A": "Entrepreneurial Skills",
    "IT Part B": "Fundamentals of Java Programming"
  },

  6: {
    Maths: "साप्ताहिक गणित टेस्ट",
    Physics: "साप्ताहिक भौतिकी टेस्ट",
   Chemistry: "ऊष्मागतिकी – पूरे अध्याय का रिवीजन और टेस्ट",
    English: "साप्ताहिक अंग्रेजी टेस्ट",
    "English Grammar": "Grammar का साप्ताहिक टेस्ट",
    "IT Part A": "साप्ताहिक IT Part A टेस्ट",
    "IT Part B": "साप्ताहिक IT Part B टेस्ट"
  }
};
const permanentlyCompletedChapters = {
  Chemistry: [0, 1, 2, 3]
};