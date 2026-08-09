// Query Engine - JavaScript Version
// This is the brain of our study assistant. It reads your syllabus and timetable files
// and answers your questions about subjects, assignments, and class schedules.
// Works completely offline - no internet needed!

const fs = require("fs");
const path = require("path");

// Where we keep your data files
const SYLLABUS_PATH = path.join(__dirname, "semester5_syllabus.json");
const TIMETABLE_PATH = path.join(__dirname, "timetable.json");

// This helps us understand when you type short names like "cn" instead of "PCCO302"
const SUBJECT_ALIASES = {
  "toc": "PCCO301", "theory of computation": "PCCO301",
  "cn": "PCCO302", "computer network": "PCCO302", "computer networks": "PCCO302",
  "cn lab": "PCCO303", "computer network lab": "PCCO303", "computer network laboratory": "PCCO303",
  "wt lab": "PCCO304", "web tech": "PCCO304", "web technology": "PCCO304", "web technology laboratory": "PCCO304",
  "adsl": "PCCO305", "ads": "PCCO305", "applied data structures": "PCCO305", "data structures": "PCCO305",
  "aml": "PECO311C", "applied machine learning": "PECO311C", "ml theory": "PECO311C",
  "aml lab": "PECO312C", "applied machine learning lab": "PECO312C", "ml lab": "PECO312C", "amlis": "PECO312C",
  "iot": "MDCO321", "internet of things": "MDCO321",
  "e-business": "OECO331A", "ebusiness": "OECO331A", "oe": "OECO331A",
  "cr": "SECO361", "corporate readiness": "SECO361",
  "mini project": "SECO365", "skill enhancement": "SECO365",
  "python": "HOCO391", "advanced python": "HOCO391", "honors": "HOCO391"
};

// Read the syllabus file and return it as an object
function loadSyllabus() {
  return JSON.parse(fs.readFileSync(SYLLABUS_PATH, "utf-8"));
}

// Figure out which subject the user is asking about
// We check if they typed the exact code, a nickname, or part of the subject name
function resolveSubjectCode(text, syllabus) {
  const q = text.toLowerCase();
  
  // First, check if they typed the exact subject code
  const directMatch = Object.keys(syllabus).find(code => q.includes(code.toLowerCase()));
  if (directMatch) return directMatch;

  // Then check if they used a nickname like "cn" or "adsl"
  // We sort by length so "cn lab" matches before "cn"
  const aliasKeys = Object.keys(SUBJECT_ALIASES).sort((a, b) => b.length - a.length);
  const aliasHit = aliasKeys.find(alias => q.includes(alias));
  if (aliasHit) return SUBJECT_ALIASES[aliasHit];

  // Finally, check if they typed part of the subject name
  const nameHit = Object.keys(syllabus).find(code => q.includes(syllabus[code].name.toLowerCase()));
  return nameHit || null;
}

// Extract the assignment number from the user's question
function extractAssignmentNumber(text) {
  const m = text.match(/assignment\s*#?\s*(\d+)|(\d+)\s*(st|nd|rd|th)?\s*assignment/i);
  if (m) return parseInt(m[1] || m[2], 10);
  return null;
}

// Extract the unit number from the user's question
function extractUnitNumber(text) {
  const m = text.match(/unit\s*#?\s*(\d+|[ivx]+)/i);
  if (!m) return null;
  const raw = m[1].toLowerCase();
  const romanMap = { i: 1, ii: 2, iii: 3, iv: 4, v: 5 };
  return romanMap[raw] || parseInt(raw, 10);
}

// Check if the user is asking about assignments
function wantsAssignments(text) {
  return /assignment|problem statement|lab work|practical/i.test(text);
}

// Check if the user is asking about syllabus topics
function wantsTopics(text) {
  return /topic|syllabus|unit|chapter|curriculum/i.test(text);
}

// Make the assignment information look nice and readable
function formatAssignment(a) {
  let out = `Assignment ${a.num}: ${a.task}`;
  if (a.dates && a.dates[0] !== "-") out += `\n(Date: ${a.dates.join(", ")})`;
  if (a.hours) out += `\n(${a.hours} hrs)`;
  return out;
}

// Make the unit information look nice and readable
function formatUnit(u) {
  return `Unit ${u.unit}: ${u.title} (${u.hours} hrs)\nTopics: ${u.topics}`;
}

// Find out what your next class is today
function getNextLecture() {
  if (!fs.existsSync(TIMETABLE_PATH)) return "No timetable.json found.";
  const timetable = JSON.parse(fs.readFileSync(TIMETABLE_PATH, "utf-8"));
  const now = new Date();
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const today = days[now.getDay()];
  const currentTime = now.toTimeString().slice(0, 5);
  const todayClasses = timetable[today] || [];
  const upcoming = todayClasses.find(c => c.time > currentTime);
  if (upcoming) return `Next lecture today (${today}): ${upcoming.subject} at ${upcoming.time}.`;
  return `No more lectures today (${today}).`;
}

// This is the main function that answers your questions
// It figures out what you want and gives you the right information
function answer(query) {
  const text = (query || "").trim();
  if (!text) return "Please type a question. For example: 'ADSL assignment 5' or 'TOC unit 3 topics'.";

  // Check if they want to know about the next class
  if (/next lecture|next class/i.test(text)) {
    return getNextLecture();
  }

  // Load the syllabus data
  const syllabus = loadSyllabus();
  
  // Figure out which subject they're asking about
  const code = resolveSubjectCode(text, syllabus);
  if (!code) {
    return `Sorry, I couldn't find that subject in "${text}".\nKnown subjects: ${Object.keys(syllabus).join(", ")}`;
  }
  
  const subj = syllabus[code];
  const assignNum = extractAssignmentNumber(text);
  const unitNum = extractUnitNumber(text);

  // If they asked for a specific assignment number
  if (assignNum !== null && subj.assignments) {
    const a = subj.assignments.find(x => x.num === assignNum);
    if (!a) return `${code} (${subj.name}) doesn't have assignment #${assignNum}. It has ${subj.assignments.length} assignments total.`;
    return `${code}: ${subj.name}\n\n${formatAssignment(a)}`;
  }

  // If they asked for a specific unit
  if (unitNum !== null && subj.units) {
    const romanArr = ["I","II","III","IV","V","VI","VII"];
    const u = subj.units.find(x => x.unit === romanArr[unitNum - 1] || x.unit === String(unitNum));
    if (!u) return `${code} (${subj.name}) doesn't have Unit ${unitNum}.`;
    return `${code}: ${subj.name}\n\n${formatUnit(u)}`;
  }

  // If they want all assignments
  if (wantsAssignments(text)) {
    if (!subj.assignments) return `${code} (${subj.name}) is a theory subject with no lab assignments.`;
    const list = subj.assignments.map(formatAssignment).join("\n\n");
    const note = subj.note ? `\n\nNote: ${subj.note}` : "";
    return `${code}: ${subj.name} — All Assignments\n\n${list}${note}`;
  }

  // If they want syllabus topics
  if (wantsTopics(text) || subj.units) {
    if (!subj.units) {
      if (subj.assignments) {
        const list = subj.assignments.map(formatAssignment).join("\n\n");
        return `${code}: ${subj.name} — All Assignments\n\n${list}`;
      }
      return `${code} (${subj.name}) has no unit-wise topics on file.`;
    }
    const list = subj.units.map(formatUnit).join("\n\n");
    return `${code}: ${subj.name} — Syllabus\n\n${list}`;
  }

  // Default: show everything about the subject
  let out = `${code}: ${subj.name} (${subj.type}, ${subj.credits} credits)\n${subj.scheme}`;
  if (subj.units) out += `\n\n` + subj.units.map(formatUnit).join("\n\n");
  if (subj.assignments) out += `\n\nAssignments:\n` + subj.assignments.map(formatAssignment).join("\n\n");
  return out;
}

module.exports = { answer };
