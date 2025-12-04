export const suggestTimesForMedication = (medicationName) => {
  const name = medicationName.toLowerCase().trim();

  const suggestion = {
    frequency: "once-daily",
    times: ["09:00"],
    reason: "Default morning time",
  };

  // Morning medications
  if (
    name.includes("morning") ||
    name.includes("breakfast") ||
    name.includes("am") ||
    name.includes("thyroid") ||
    name.includes("levothyroxine")
  ) {
    suggestion.frequency = "once-daily";
    suggestion.times = ["08:00"];
    suggestion.reason = "Morning medication - best taken early";
    return suggestion;
  }

  // Night/Evening medications
  if (
    name.includes("night") ||
    name.includes("evening") ||
    name.includes("pm") ||
    name.includes("bedtime") ||
    name.includes("sleep") ||
    name.includes("melatonin")
  ) {
    suggestion.frequency = "once-daily";
    suggestion.times = ["21:00"];
    suggestion.reason = "Night medication - take before bed";
    return suggestion;
  }

  // Antibiotics
  if (
    name.includes("antibiotic") ||
    name.includes("amoxicillin") ||
    name.includes("azithromycin") ||
    name.includes("ciprofloxacin") ||
    name.includes("doxycycline") ||
    name.includes("cephalexin")
  ) {
    suggestion.frequency = "twice-daily";
    suggestion.times = ["08:00", "20:00"];
    suggestion.reason = "Antibiotic - 12 hour spacing recommended";
    return suggestion;
  }

  // Pain medication
  if (
    name.includes("pain") ||
    name.includes("ibuprofen") ||
    name.includes("paracetamol") ||
    name.includes("acetaminophen") ||
    name.includes("aspirin")
  ) {
    suggestion.frequency = "three-times";
    suggestion.times = ["08:00", "14:00", "20:00"];
    suggestion.reason = "Pain relief - evenly spaced throughout day";
    return suggestion;
  }

  // Vitamins (morning)
  if (
    name.includes("vitamin") ||
    name.includes("supplement") ||
    name.includes("multivitamin") ||
    name.includes("calcium") ||
    name.includes("iron")
  ) {
    suggestion.frequency = "once-daily";
    suggestion.times = ["09:00"];
    suggestion.reason = "Vitamin/Supplement - best absorbed in morning";
    return suggestion;
  }

  // Blood pressure medication
  if (
    name.includes("blood pressure") ||
    name.includes("bp") ||
    name.includes("amlodipine") ||
    name.includes("losartan") ||
    name.includes("enalapril") ||
    name.includes("metoprolol")
  ) {
    suggestion.frequency = "once-daily";
    suggestion.times = ["08:00"];
    suggestion.reason = "BP medication - morning dose recommended";
    return suggestion;
  }

  // Diabetes medication (before meals)
  if (
    name.includes("diabetes") ||
    name.includes("sugar") ||
    name.includes("metformin") ||
    name.includes("glimepiride") ||
    name.includes("insulin")
  ) {
    suggestion.frequency = "twice-daily";
    suggestion.times = ["08:00", "20:00"];
    suggestion.reason = "Diabetes medication - before major meals";
    return suggestion;
  }

  // After food indicators
  if (name.includes("after food") || name.includes("after meal")) {
    suggestion.frequency = "three-times";
    suggestion.times = ["09:00", "14:00", "21:00"];
    suggestion.reason = "After meals - breakfast, lunch, dinner";
    return suggestion;
  }

  // Before food indicators
  if (name.includes("before food") || name.includes("before meal")) {
    suggestion.frequency = "three-times";
    suggestion.times = ["08:00", "13:00", "20:00"];
    suggestion.reason = "Before meals - 30 min before eating";
    return suggestion;
  }

  // Twice daily (default 12-hour spacing)
  if (
    name.includes("twice") ||
    name.includes("bid") ||
    name.includes("2x") ||
    name.includes("two times")
  ) {
    suggestion.frequency = "twice-daily";
    suggestion.times = ["09:00", "21:00"];
    suggestion.reason = "Twice daily - 12 hour spacing";
    return suggestion;
  }

  // Three times daily
  if (
    name.includes("three times") ||
    name.includes("tid") ||
    name.includes("3x") ||
    name.includes("thrice")
  ) {
    suggestion.frequency = "three-times";
    suggestion.times = ["08:00", "14:00", "20:00"];
    suggestion.reason = "Three times daily - evenly spaced";
    return suggestion;
  }

  // Four times daily
  if (
    name.includes("four times") ||
    name.includes("qid") ||
    name.includes("4x")
  ) {
    suggestion.frequency = "four-times";
    suggestion.times = ["08:00", "12:00", "16:00", "20:00"];
    suggestion.reason = "Four times daily - evenly spaced";
    return suggestion;
  }

  return suggestion;
};

export const detectMedicationKeywords = (medicationName) => {
  const name = medicationName.toLowerCase().trim();
  const keywords = [];

  const keywordMap = {
    "Morning Medication": ["morning", "breakfast", "am"],
    "Night Medication": ["night", "evening", "pm", "bedtime", "sleep"],
    Antibiotic: ["antibiotic", "amoxicillin", "azithromycin"],
    "Pain Relief": ["pain", "ibuprofen", "paracetamol", "aspirin"],
    "Vitamin/Supplement": ["vitamin", "supplement", "calcium"],
    "Blood Pressure": ["blood pressure", "bp", "amlodipine"],
    "Diabetes Medication": ["diabetes", "sugar", "metformin"],
    "After Meals": ["after food", "after meal"],
    "Before Meals": ["before food", "before meal"],
  };

  for (const [category, words] of Object.entries(keywordMap)) {
    if (words.some((word) => name.includes(word))) {
      keywords.push(category);
    }
  }

  return keywords;
};

export const hasSmartSuggestions = (medicationName) => {
  const keywords = detectMedicationKeywords(medicationName);
  return keywords.length > 0;
};
