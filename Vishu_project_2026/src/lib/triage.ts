export type TriageLevel = 1 | 2 | 3 | 4 | 5;
export type Sex = "F" | "M" | "O";
export type Avpu = "A" | "V" | "P" | "U";

export interface Vitals {
  systolic?: number;
  diastolic?: number;
  heartRate?: number;
  respiratoryRate?: number;
  spo2?: number;
  temperature?: number;
  painScore?: number;
  avpu?: Avpu;
}

export interface Intake {
  age: number;
  sex: Sex;
  complaint: string;
  vitals: Vitals;
  conditions: string[];
}

export interface LevelInfo {
  label: string;
  short: string;
  color: string;
  waitMin: number;
  description: string;
}

export const LEVELS: Record<TriageLevel, LevelInfo> = {
  1: {
    label: "Resuscitation",
    short: "Immediate",
    color: "var(--site-l1)",
    waitMin: 0,
    description: "Life threat. Resuscitation bay now.",
  },
  2: {
    label: "Emergent",
    short: "≤10 min",
    color: "var(--site-l2)",
    waitMin: 10,
    description: "High risk of deterioration. Doctor within 10 minutes.",
  },
  3: {
    label: "Urgent",
    short: "≤30 min",
    color: "var(--site-l3)",
    waitMin: 30,
    description: "Stable now, may worsen. Seen within 30 minutes.",
  },
  4: {
    label: "Less urgent",
    short: "≤60 min",
    color: "var(--site-l4)",
    waitMin: 60,
    description: "One resource needed. Seen within an hour.",
  },
  5: {
    label: "Routine",
    short: "≤120 min",
    color: "var(--site-l5)",
    waitMin: 120,
    description: "Self-care, refill or paperwork. Within two hours.",
  },
};

export interface ComplaintFlag {
  id: string;
  label: string;
  weight: number;
  department?: string;
  patterns: string[];
}

export const LEXICON: ComplaintFlag[] = [
  { id: "chest", label: "Chest pain", weight: 4, department: "Cardiology", patterns: ["chest pain", "chest tightness", "chest pressure", "pain in chest", "seene me dard", "seene mein dard", "chhati me dard", "chhati mein dard"] },
  { id: "radiation", label: "Pain radiating / left arm", weight: 3, patterns: ["left arm", "jaw pain", "radiating", "radiates", "left shoulder", "shoulder pain"] },
  { id: "sweating", label: "Cold sweating", weight: 2, patterns: ["sweating", "sweat", "pasina", "paseena", "clammy"] },
  { id: "breathless", label: "Breathlessness", weight: 4, department: "Pulmonology", patterns: ["breathless", "short of breath", "shortness of breath", "difficulty breathing", "cannot breathe", "can not breathe", "saans", "sans lene", "dam ghut", "ghutan"] },
  { id: "face", label: "Face droop", weight: 5, department: "Neurology", patterns: ["face droop", "facial droop", "smile uneven", "muh tedha"] },
  { id: "armWeak", label: "One-sided weakness", weight: 5, department: "Neurology", patterns: ["arm weakness", "arm numb", "leg weakness", "one side weak", "half body"] },
  { id: "speech", label: "Speech difficulty", weight: 4, department: "Neurology", patterns: ["slurred speech", "cannot speak", "speech difficulty", "bolne me"] },
  { id: "worstHeadache", label: "Thunderclap headache", weight: 4, department: "Neurology", patterns: ["worst headache", "thunderclap"] },
  { id: "headache", label: "Headache", weight: 2, department: "Neurology", patterns: ["headache", "head pain", "sar dard"] },
  { id: "seizure", label: "Seizure", weight: 5, department: "Neurology", patterns: ["seizure", "fits", "convulsion", "jhatka", "mirgi"] },
  { id: "unconscious", label: "Unconscious / collapsed", weight: 6, department: "Neurology", patterns: ["unconscious", "fainted", "collapsed", "behosh", "behoshi"] },
  { id: "confusion", label: "Confusion / drowsiness", weight: 4, department: "Neurology", patterns: ["confused", "confusion", "drowsy", "not responding", "altered"] },
  { id: "bleeding", label: "Significant bleeding", weight: 5, department: "General Surgery", patterns: ["heavy bleeding", "bleeding heavily", "uncontrolled bleeding", "vomiting blood", "blood in vomit", "black stool", "melena", "bleeding from", "khoon"] },
  { id: "anaphylaxis", label: "Throat swelling / hives", weight: 5, department: "Emergency Medicine", patterns: ["throat swelling", "throat closing", "swollen lips", "hives", "anaphylaxis", "gala sujan", "severe allergy"] },
  { id: "pregnancy", label: "Pregnancy-related visit", weight: 2, department: "Obstetrics", patterns: ["pregnant", "pregnancy", "garbhvati"] },
  { id: "abdomen", label: "Abdominal pain", weight: 3, department: "General Surgery", patterns: ["abdominal pain", "stomach pain", "belly pain", "abdomen", "pet dard", "pet me dard"] },
  { id: "rigid", label: "Rigid abdomen", weight: 4, department: "General Surgery", patterns: ["rigid abdomen", "board-like", "guarding"] },
  { id: "vomit", label: "Vomiting", weight: 2, patterns: ["vomiting", "vomit", "ulti"] },
  { id: "diarrhea", label: "Loose motions", weight: 2, patterns: ["diarrhea", "loose motion", "dast"] },
  { id: "dehydration", label: "Dehydration signs", weight: 3, patterns: ["dehydrated", "dry mouth", "no urine", "not passing urine"] },
  { id: "fever", label: "Fever", weight: 2, patterns: ["fever", "bukhar", "high temperature"] },
  { id: "cough", label: "Cough", weight: 1, patterns: ["cough", "khansi"] },
  { id: "wheeze", label: "Wheezing / asthma", weight: 3, department: "Pulmonology", patterns: ["wheezing", "asthma", "inhaler"] },
  { id: "headInjury", label: "Head injury", weight: 5, department: "Neurology", patterns: ["head injury", "hit his head", "hit her head", "head trauma", "sir par chot"] },
  { id: "fracture", label: "Suspected fracture", weight: 3, department: "Orthopaedics", patterns: ["fracture", "broken bone", "cannot move", "unable to walk", "fall from", "fell"] },
  { id: "dizzy", label: "Dizziness", weight: 2, patterns: ["dizzy", "dizziness", "chakkar", "lightheaded"] },
  { id: "palpitations", label: "Palpitations", weight: 2, department: "Cardiology", patterns: ["palpitations", "heart racing", "dhadkan"] },
  { id: "urinary", label: "Urinary symptoms", weight: 1, department: "Urology", patterns: ["burning urine", "urine", "urinary"] },
  { id: "eye", label: "Eye symptoms", weight: 2, department: "Ophthalmology", patterns: ["eye pain", "vision loss", "blurred vision", "aankh"] },
  { id: "ent", label: "Ear / throat symptoms", weight: 1, department: "ENT", patterns: ["ear pain", "hearing loss", "sore throat", "gala kharab"] },
  { id: "rash", label: "Rash / itching", weight: 1, department: "Dermatology", patterns: ["rash", "itching", "khujli"] },
];

export interface DetectedFlag {
  id: string;
  label: string;
  weight: number;
  department?: string;
}

export type TrailKind = "evidence" | "vitals" | "score" | "override" | "warning" | "abstain";

export interface TrailEntry {
  kind: TrailKind;
  title: string;
  detail: string;
  delta?: number;
}

export interface FiredRule {
  id: string;
  label: string;
  level: TriageLevel;
  detail: string;
}

export interface TriageResult {
  status: "triaged" | "abstained";
  level: TriageLevel | null;
  department: string;
  confidence: number | null;
  score: number;
  trail: TrailEntry[];
  redFlags: DetectedFlag[];
  rules: FiredRule[];
  waitTargetMin: number | null;
  summary: string;
  invalidReasons: string[];
  missingWarnings: string[];
  intake: Intake;
}

const num = (n: number | undefined): n is number => typeof n === "number" && Number.isFinite(n);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9%°\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectFlags(complaint: string): DetectedFlag[] {
  const text = normalize(complaint);
  if (!text) return [];
  const found: DetectedFlag[] = [];
  for (const flag of LEXICON) {
    if (flag.patterns.some((p) => text.includes(p))) {
      found.push({ id: flag.id, label: flag.label, weight: flag.weight, department: flag.department });
    }
  }
  return found;
}

export function countVitals(v: Vitals): number {
  return ([v.heartRate, v.systolic, v.respiratoryRate, v.spo2] as Array<number | undefined>).filter(num).length;
}

export function levelFromScore(score: number): TriageLevel {
  if (score >= 20) return 1;
  if (score >= 13) return 2;
  if (score >= 8) return 3;
  if (score >= 4) return 4;
  return 5;
}

function bandLabel(score: number): string {
  if (score >= 20) return "20+ → level 1";
  if (score >= 13) return "13–19 → level 2";
  if (score >= 8) return "8–12 → level 3";
  if (score >= 4) return "4–7 → level 4";
  return "0–3 → level 5";
}

function scoreVitals(v: Vitals, trail: TrailEntry[]): number {
  let total = 0;
  const add = (title: string, detail: string, delta: number) => {
    total += delta;
    trail.push({ kind: "vitals", title, detail, delta });
  };

  if (num(v.heartRate)) {
    const hr = v.heartRate;
    if (hr >= 141 || hr <= 39) add(`Heart rate ${hr} bpm`, "Extreme tachycardia or bradycardia", 6);
    else if (hr >= 121 || hr <= 49) add(`Heart rate ${hr} bpm`, "Marked tachycardia or bradycardia", 4);
    else if (hr >= 111) add(`Heart rate ${hr} bpm`, "Tachycardia above 110", 3);
    else if (hr >= 101) add(`Heart rate ${hr} bpm`, "Tachycardia above 100", 2);
    else if (hr >= 91) add(`Heart rate ${hr} bpm`, "Borderline tachycardia", 1);
  }

  if (num(v.systolic)) {
    const sbp = v.systolic;
    if (sbp < 80) add(`Systolic BP ${sbp} mmHg`, "Severe hypotension", 8);
    else if (sbp < 90) add(`Systolic BP ${sbp} mmHg`, "Hypotension", 6);
    else if (sbp < 100) add(`Systolic BP ${sbp} mmHg`, "Borderline hypotension", 4);
    else if (sbp < 110) add(`Systolic BP ${sbp} mmHg`, "Low-normal systolic", 2);
    else if (sbp >= 200) add(`Systolic BP ${sbp} mmHg`, "Severe hypertension", 4);
    else if (sbp >= 180) add(`Systolic BP ${sbp} mmHg`, "Marked hypertension", 2);
  }

  if (num(v.respiratoryRate)) {
    const rr = v.respiratoryRate;
    if (rr < 8 || rr >= 30) add(`Respiratory rate ${rr}/min`, "Ventilatory failure range", 6);
    else if (rr < 12 || rr >= 25) add(`Respiratory rate ${rr}/min`, "Abnormal respiratory rate", 4);
    else if (rr >= 21) add(`Respiratory rate ${rr}/min`, "Mild tachypnoea", 2);
  }

  if (num(v.spo2)) {
    const s = v.spo2;
    if (s < 85) add(`SpO₂ ${s}%`, "Critical hypoxia", 10);
    else if (s < 90) add(`SpO₂ ${s}%`, "Hypoxia below 90%", 8);
    else if (s < 93) add(`SpO₂ ${s}%`, "Hypoxia below 93%", 5);
    else if (s < 95) add(`SpO₂ ${s}%`, "Low saturation below 95%", 3);
    else if (s < 97) add(`SpO₂ ${s}%`, "Borderline saturation", 1);
  }

  if (num(v.temperature)) {
    const t = v.temperature;
    if (t < 35) add(`Temperature ${t} °C`, "Hypothermia", 5);
    else if (t < 36) add(`Temperature ${t} °C`, "Low temperature", 3);
    else if (t >= 40) add(`Temperature ${t} °C`, "Hyperpyrexia", 5);
    else if (t >= 39) add(`Temperature ${t} °C`, "High fever", 3);
    else if (t >= 38) add(`Temperature ${t} °C`, "Fever", 1);
  }

  if (num(v.painScore)) {
    const p = v.painScore;
    if (p >= 9) add(`Pain ${p}/10`, "Severe pain", 3);
    else if (p >= 7) add(`Pain ${p}/10`, "Uncontrolled pain", 2);
    else if (p >= 4) add(`Pain ${p}/10`, "Moderate pain", 1);
  }

  if (v.avpu && v.avpu !== "A") {
    const delta = v.avpu === "V" ? 4 : v.avpu === "P" ? 7 : 10;
    add(`Consciousness ${v.avpu}`, "Reduced level of consciousness", delta);
  }

  return total;
}

interface RuleContext {
  intake: Intake;
  v: Vitals;
  has: (id: string) => boolean;
  cond: (name: string) => boolean;
}

export interface EscalationRule {
  id: string;
  label: string;
  level: TriageLevel;
  detail: string;
  test: (ctx: RuleContext) => boolean;
}

export const ESCALATION_RULES: EscalationRule[] = [
  { id: "HYP", label: "Hypoxia", level: 1, detail: "SpO₂ below 90%.", test: ({ v }) => num(v.spo2) && v.spo2 < 90 },
  { id: "SHK", label: "Hypotensive shock", level: 1, detail: "Systolic BP below 90 mmHg.", test: ({ v }) => num(v.systolic) && v.systolic < 90 },
  { id: "TAC", label: "Extreme tachycardia", level: 1, detail: "Heart rate above 130 bpm.", test: ({ v }) => num(v.heartRate) && v.heartRate > 130 },
  { id: "BRA", label: "Severe bradycardia", level: 1, detail: "Heart rate below 40 bpm.", test: ({ v }) => num(v.heartRate) && v.heartRate < 40 },
  { id: "VEN", label: "Ventilatory failure", level: 1, detail: "Respiratory rate below 8 or 30+ per minute.", test: ({ v }) => num(v.respiratoryRate) && (v.respiratoryRate < 8 || v.respiratoryRate >= 30) },
  { id: "STR", label: "Stroke pattern", level: 1, detail: "Face droop, one-sided weakness or speech difficulty.", test: ({ has }) => has("face") || has("armWeak") || has("speech") },
  { id: "ACS", label: "Acute coronary pattern", level: 1, detail: "Chest pain radiating, with sweating or breathlessness.", test: ({ has }) => has("chest") && (has("radiation") || has("sweating") || has("breathless")) },
  { id: "ANA", label: "Anaphylaxis pattern", level: 1, detail: "Throat swelling, hives or a severe allergic reaction.", test: ({ has }) => has("anaphylaxis") },
  { id: "BLD", label: "Major bleeding", level: 1, detail: "Reported heavy or uncontrolled bleeding.", test: ({ has }) => has("bleeding") },
  { id: "UNC", label: "Unresponsive patient", level: 1, detail: "Unconscious, collapsed, or responding only to pain.", test: ({ has, v }) => has("unconscious") || v.avpu === "P" || v.avpu === "U" },
  { id: "SEZ", label: "Active seizure", level: 1, detail: "Seizure reported at or before arrival.", test: ({ has }) => has("seizure") },
  { id: "PRB", label: "Pregnancy with bleeding", level: 1, detail: "Pregnancy plus any reported bleeding.", test: ({ has, cond }) => (has("pregnancy") || cond("Pregnancy")) && has("bleeding") },
  { id: "PRG", label: "Pregnancy with abdominal pain", level: 3, detail: "Obstetric review needed within 30 minutes.", test: ({ has, cond }) => (has("pregnancy") || cond("Pregnancy")) && has("abdomen") },
  { id: "ALC", label: "Reduced consciousness", level: 2, detail: "Responds to voice only, or is confused.", test: ({ has, v }) => v.avpu === "V" || has("confusion") },
  { id: "SEP", label: "Sepsis physiology", level: 2, detail: "Fever with low BP, tachycardia or tachypnoea.", test: ({ has, v }) => has("fever") && ((num(v.systolic) && v.systolic < 100) || (num(v.heartRate) && v.heartRate > 110) || (num(v.respiratoryRate) && v.respiratoryRate > 22)) },
  { id: "HYP2", label: "Hyperpyrexia", level: 2, detail: "Temperature 40 °C or higher.", test: ({ v }) => num(v.temperature) && v.temperature >= 40 },
  { id: "HTN", label: "Severe hypertension", level: 2, detail: "Systolic BP 200 mmHg or higher.", test: ({ v }) => num(v.systolic) && v.systolic >= 200 },
  { id: "RIG", label: "Rigid abdomen", level: 2, detail: "Board-like abdomen or guarding.", test: ({ has }) => has("rigid") },
  { id: "CP2", label: "Undifferentiated chest pain", level: 2, detail: "Chest pain without a clear benign cause.", test: ({ has }) => has("chest") },
  { id: "BR2", label: "Breathlessness", level: 2, detail: "Breathlessness without documented normal saturation.", test: ({ has, v }) => has("breathless") && (!num(v.spo2) || v.spo2 < 95) },
  { id: "PAI", label: "Severe pain", level: 2, detail: "Pain score 9 or 10 out of 10.", test: ({ v }) => num(v.painScore) && v.painScore >= 9 },
  { id: "EHI", label: "Elderly head injury", level: 2, detail: "Head injury in a patient aged 65 or older.", test: ({ has, intake }) => has("headInjury") && intake.age >= 65 },
];

export interface RuleInfo {
  id: string;
  label: string;
  level: TriageLevel;
  detail: string;
}

export const RULEBOOK: RuleInfo[] = ESCALATION_RULES.map(({ id, label, level, detail }) => ({ id, label, level, detail }));

export const ABSTAIN_RULES = [
  "SpO₂ outside 1–100% (for example 0)",
  "Systolic BP at or below 0, or above 300 mmHg",
  "Systolic not higher than diastolic",
  "Heart rate at or below 0, or above 300 bpm",
  "Respiratory rate at or below 0, or above 80 /min",
  "Temperature outside 30–45 °C (for example 96 °C)",
  "Pain score outside 0–10",
  "No complaint and fewer than two usable vitals",
];

export interface ScoreRow {
  metric: string;
  unit: string;
  bands: Array<{ range: string; points: string }>;
}

export const SCORE_TABLE: ScoreRow[] = [
  { metric: "Heart rate", unit: "bpm", bands: [{ range: "≤39 / ≥141", points: "6" }, { range: "40–49 / 121–140", points: "4" }, { range: "111–120", points: "3" }, { range: "101–110", points: "2" }, { range: "91–100", points: "1" }, { range: "50–90", points: "0" }] },
  { metric: "Systolic BP", unit: "mmHg", bands: [{ range: "<80", points: "8" }, { range: "80–89", points: "6" }, { range: "90–99", points: "4" }, { range: "100–109", points: "2" }, { range: "≥200", points: "4" }, { range: "180–199", points: "2" }, { range: "110–179", points: "0" }] },
  { metric: "Respiratory rate", unit: "/min", bands: [{ range: "<8 / ≥30", points: "6" }, { range: "8–11 / 25–29", points: "4" }, { range: "21–24", points: "2" }, { range: "12–20", points: "0" }] },
  { metric: "SpO₂", unit: "%", bands: [{ range: "<85", points: "10" }, { range: "85–89", points: "8" }, { range: "90–92", points: "5" }, { range: "93–94", points: "3" }, { range: "95–96", points: "1" }, { range: "≥97", points: "0" }] },
  { metric: "Temperature", unit: "°C", bands: [{ range: "<35", points: "5" }, { range: "35–35.9", points: "3" }, { range: "≥40", points: "5" }, { range: "39–39.9", points: "3" }, { range: "38–38.9", points: "1" }, { range: "36–37.9", points: "0" }] },
  { metric: "Pain score", unit: "0–10", bands: [{ range: "9–10", points: "3" }, { range: "7–8", points: "2" }, { range: "4–6", points: "1" }, { range: "0–3", points: "0" }] },
  { metric: "Consciousness", unit: "AVPU", bands: [{ range: "U", points: "10" }, { range: "P", points: "7" }, { range: "V", points: "4" }, { range: "A", points: "0" }] },
  { metric: "Age", unit: "years", bands: [{ range: "≥80 or <5", points: "3" }, { range: "65–79 or 5–13", points: "1" }, { range: "14–64", points: "0" }] },
];

function implausibleReasons(intake: Intake): string[] {
  const out: string[] = [];
  const v = intake.vitals;
  if (!Number.isFinite(intake.age) || intake.age < 0 || intake.age > 110) {
    out.push(`Age ${intake.age} is outside the supported 0–110 range.`);
  }
  if (num(v.spo2) && (v.spo2 <= 0 || v.spo2 > 100)) {
    out.push(`SpO₂ ${v.spo2}% is not a possible reading (valid 1–100%).`);
  }
  if (num(v.systolic) && (v.systolic <= 0 || v.systolic > 300)) {
    out.push(`Systolic BP ${v.systolic} mmHg is outside 1–300.`);
  }
  if (num(v.diastolic) && (v.diastolic <= 0 || v.diastolic > 200)) {
    out.push(`Diastolic BP ${v.diastolic} mmHg is outside 1–200.`);
  }
  if (num(v.systolic) && num(v.diastolic) && v.systolic > 0 && v.diastolic > 0 && v.systolic <= v.diastolic) {
    out.push(`Systolic ${v.systolic} must be higher than diastolic ${v.diastolic}.`);
  }
  if (num(v.heartRate) && (v.heartRate <= 0 || v.heartRate > 300)) {
    out.push(`Heart rate ${v.heartRate} bpm is outside 1–300.`);
  }
  if (num(v.respiratoryRate) && (v.respiratoryRate <= 0 || v.respiratoryRate > 80)) {
    out.push(`Respiratory rate ${v.respiratoryRate} /min is outside 1–80.`);
  }
  if (num(v.temperature) && (v.temperature < 30 || v.temperature > 45)) {
    out.push(`Temperature ${v.temperature} °C is outside 30–45 °C.`);
  }
  if (num(v.painScore) && (v.painScore < 0 || v.painScore > 10)) {
    out.push(`Pain score ${v.painScore} is outside 0–10.`);
  }
  return out;
}

function abstained(intake: Intake, reasons: string[]): TriageResult {
  return {
    status: "abstained",
    level: null,
    department: "Nurse review",
    confidence: null,
    score: 0,
    trail: reasons.map((r) => ({ kind: "abstain", title: "Unsafe reading rejected", detail: r })),
    redFlags: [],
    rules: [],
    waitTargetMin: null,
    summary: "No level issued — escalate to a nurse.",
    invalidReasons: reasons,
    missingWarnings: [],
    intake,
  };
}

function pickDepartment(intake: Intake, flags: DetectedFlag[]): string {
  if (intake.age < 14) return "Paediatrics";
  const pregnant = flags.some((f) => f.id === "pregnancy") || intake.conditions.includes("Pregnancy");
  const bleeding = flags.some((f) => f.id === "bleeding");
  if (pregnant && bleeding) return "Obstetrics";
  const ranked = flags.filter((f) => f.department).sort((a, b) => b.weight - a.weight);
  if (ranked.length > 0) return ranked[0].department!;
  if (pregnant) return "Obstetrics";
  return "General Medicine";
}

export function triage(intake: Intake): TriageResult {
  const invalid = implausibleReasons(intake);
  if (invalid.length > 0) return abstained(intake, invalid);

  const complaint = intake.complaint.trim();
  if (complaint.length < 3 && countVitals(intake.vitals) < 2) {
    return abstained(intake, ["No usable intake: add a complaint, or at least two vital signs."]);
  }

  const v = intake.vitals;
  const flags = detectFlags(complaint);
  const has = (id: string) => flags.some((f) => f.id === id);
  const cond = (name: string) => intake.conditions.includes(name);
  const trail: TrailEntry[] = [];

  for (const flag of flags) {
    trail.push({ kind: "evidence", title: flag.label, detail: "Matched in the complaint text.", delta: flag.weight });
  }

  let score = flags.reduce((sum, f) => sum + f.weight, 0);

  const combo = (title: string, detail: string, delta: number) => {
    score += delta;
    trail.push({ kind: "evidence", title, detail, delta });
  };

  if (has("chest") && (has("radiation") || has("sweating") || has("breathless"))) {
    combo("Coronary pattern", "Chest pain plus radiation, sweating or breathlessness.", 2);
  }
  if ((has("face") ? 1 : 0) + (has("armWeak") ? 1 : 0) + (has("speech") ? 1 : 0) >= 2) {
    combo("Stroke pattern", "Two or more FAST signs in the complaint.", 2);
  }
  if (has("fever") && ((num(v.heartRate) && v.heartRate > 110) || (num(v.systolic) && v.systolic < 100) || (num(v.respiratoryRate) && v.respiratoryRate > 22))) {
    combo("Possible sepsis", "Fever with abnormal circulation or breathing.", 2);
  }
  if ((has("diarrhea") || has("vomit")) && has("dehydration")) {
    combo("Dehydration risk", "Fluid loss with dehydration signs.", 2);
  }
  if (cond("Immunosuppressed") && has("fever")) {
    combo("Immunosuppressed with fever", "Low reserve against infection.", 2);
  }

  score += scoreVitals(v, trail);

  let agePoints = 0;
  let ageNote = "";
  if (intake.age >= 80) {
    agePoints = 3;
    ageNote = "80+ years: lower physiological reserve.";
  } else if (intake.age >= 65) {
    agePoints = 1;
    ageNote = "65+ years: slower compensation.";
  } else if (intake.age < 5) {
    agePoints = 3;
    ageNote = "Under 5 years: decompensates quickly.";
  } else if (intake.age < 14) {
    agePoints = 1;
    ageNote = "Paediatric patient.";
  }
  if (agePoints > 0) {
    score += agePoints;
    trail.push({ kind: "evidence", title: `Age ${intake.age}`, detail: ageNote, delta: agePoints });
  }

  const baseLevel = levelFromScore(score);
  trail.push({
    kind: "score",
    title: `Safety score ${score}`,
    detail: `Score band ${bandLabel(score)}. Hard rules can only raise severity.`,
  });

  const missing: string[] = [];
  if (!num(v.heartRate)) missing.push("heart rate");
  if (!num(v.systolic)) missing.push("systolic BP");
  if (!num(v.respiratoryRate)) missing.push("respiratory rate");
  if (!num(v.spo2)) missing.push("SpO₂");
  if (!num(v.temperature)) missing.push("temperature");
  if (missing.length > 0) {
    trail.push({
      kind: "warning",
      title: `${missing.length} vitals missing`,
      detail: `${missing.join(", ")}. Confidence is reduced; complete the vitals when possible.`,
    });
  }

  const ctx: RuleContext = { intake, v, has, cond };
  const rules: FiredRule[] = ESCALATION_RULES.filter((r) => r.test(ctx)).map(({ id, label, level, detail }) => ({ id, label, level, detail }));

  for (const rule of rules) {
    trail.push({
      kind: "override",
      title: `Rule ${rule.id} · ${rule.label}`,
      detail: `${rule.detail} Escalates to level ${rule.level}.`,
    });
  }

  let level = baseLevel;
  for (const rule of rules) {
    if (rule.level < level) level = rule.level;
  }
  if (level < baseLevel) {
    trail.push({
      kind: "score",
      title: `Escalated to level ${level}`,
      detail: "A hard safety rule outranked the computed score.",
    });
  }

  let confidence = 94;
  if (!num(v.heartRate)) confidence -= 5;
  if (!num(v.systolic)) confidence -= 5;
  if (!num(v.respiratoryRate)) confidence -= 5;
  if (!num(v.spo2)) confidence -= 5;
  if (!num(v.temperature)) confidence -= 3;
  if (flags.length === 0) confidence -= 5;
  if (complaint.length < 12) confidence -= 4;
  confidence = Math.max(55, Math.min(97, Math.round(confidence)));

  const department = pickDepartment(intake, flags);
  const info = LEVELS[level];
  const summary = `Level ${level} ${info.label} · ${department} · ${level === 1 ? "resus now" : `within ${info.waitMin} min`}`;

  return {
    status: "triaged",
    level,
    department,
    confidence,
    score,
    trail,
    redFlags: flags,
    rules,
    waitTargetMin: info.waitMin,
    summary,
    invalidReasons: [],
    missingWarnings: missing,
    intake,
  };
}

export interface DemoCase {
  id: string;
  name: string;
  blurb: string;
  intake: Intake;
}

export const DEMO_CASES: DemoCase[] = [
  {
    id: "acs",
    name: "Chest pain · 58M",
    blurb: "ACS pattern, stable vitals",
    intake: {
      age: 58,
      sex: "M",
      complaint: "Chest pain for 40 minutes, radiating to left arm, sweating",
      vitals: { systolic: 150, diastolic: 95, heartRate: 104, respiratoryRate: 18, spo2: 96, temperature: 37, painScore: 8, avpu: "A" },
      conditions: ["Hypertension"],
    },
  },
  {
    id: "stroke",
    name: "Stroke · 71F",
    blurb: "Face droop, arm weakness",
    intake: {
      age: 71,
      sex: "F",
      complaint: "Face droop and slurred speech since morning, right arm weakness",
      vitals: { systolic: 178, diastolic: 96, heartRate: 92, respiratoryRate: 18, spo2: 97, temperature: 36.8, painScore: 3, avpu: "A" },
      conditions: ["Hypertension"],
    },
  },
  {
    id: "anaphylaxis",
    name: "Anaphylaxis · 24F",
    blurb: "Throat swelling after injection",
    intake: {
      age: 24,
      sex: "F",
      complaint: "Throat swelling and hives after antibiotic injection, difficulty breathing",
      vitals: { systolic: 96, diastolic: 60, heartRate: 128, respiratoryRate: 28, spo2: 91, temperature: 37, painScore: 3, avpu: "A" },
      conditions: [],
    },
  },
  {
    id: "fever",
    name: "Viral fever · 28M",
    blurb: "Routine febrile illness",
    intake: {
      age: 28,
      sex: "M",
      complaint: "Fever and body ache for 2 days, mild cough",
      vitals: { systolic: 118, diastolic: 76, heartRate: 96, respiratoryRate: 18, spo2: 98, temperature: 38.4, painScore: 3, avpu: "A" },
      conditions: [],
    },
  },
  {
    id: "abdomen",
    name: "Abdominal pain · 34F",
    blurb: "Vomiting, moderate pain",
    intake: {
      age: 34,
      sex: "F",
      complaint: "Severe stomach pain since night, vomiting twice",
      vitals: { systolic: 112, diastolic: 70, heartRate: 102, respiratoryRate: 20, spo2: 98, temperature: 37.6, painScore: 7, avpu: "A" },
      conditions: [],
    },
  },
  {
    id: "bad-data",
    name: "Bad intake · 45M",
    blurb: "BP 0, SpO₂ 0, 96 °C",
    intake: {
      age: 45,
      sex: "M",
      complaint: "Dizziness since morning, thirsty",
      vitals: { systolic: 0, diastolic: 0, heartRate: 88, respiratoryRate: 18, spo2: 0, temperature: 96, painScore: 2, avpu: "A" },
      conditions: [],
    },
  },
];