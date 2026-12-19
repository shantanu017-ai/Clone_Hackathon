import { triage, type Intake, type Sex, type TriageLevel, type TriageResult } from "./triage";

export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Range = [number, number];
type RangeNum = [number, number];

interface Archetype {
  id: string;
  weight: number;
  level: [TriageLevel, TriageLevel];
  age: RangeNum;
  complaints: string[];
  vitals: {
    systolic?: RangeNum;
    diastolic?: RangeNum;
    heartRate?: RangeNum;
    respiratoryRate?: RangeNum;
    spo2?: RangeNum;
    temperature?: RangeNum;
    painScore?: RangeNum;
  };
  conditions?: string[];
}

const ARCHETYPES: Archetype[] = [
  {
    id: "routine",
    weight: 16,
    level: [5, 5],
    age: [24, 72],
    complaints: ["Blood pressure refill, reports feeling well", "Routine diabetes follow-up, sugar stable", "Follow-up visit, old reports reviewed"],
    vitals: { systolic: [112, 134], diastolic: [70, 84], heartRate: [68, 88], respiratoryRate: [14, 18], spo2: [97, 99], temperature: [36.4, 37.2], painScore: [0, 2] },
  },
  {
    id: "viral",
    weight: 13,
    level: [4, 4],
    age: [16, 46],
    complaints: ["Fever and body ache for 2 days, mild cough", "Fever since yesterday with weakness and sore throat"],
    vitals: { heartRate: [82, 102], temperature: [37.8, 38.9], spo2: [96, 99], painScore: [0, 3] },
  },
  {
    id: "gastritis",
    weight: 9,
    level: [4, 5],
    age: [22, 55],
    complaints: ["Acidity and stomach pain after meals, mild nausea", "Stomach burning and bloating since morning"],
    vitals: { painScore: [3, 6], temperature: [36.4, 37.4] },
  },
  {
    id: "migraine",
    weight: 7,
    level: [4, 4],
    age: [20, 50],
    complaints: ["Headache since morning, light sensitivity, tired", "Head pain with nausea, no weakness"],
    vitals: { painScore: [5, 7], systolic: [110, 132] },
  },
  {
    id: "uti",
    weight: 6,
    level: [4, 4],
    age: [19, 58],
    complaints: ["Burning while passing urine since 2 days", "Urinary burning and frequency since yesterday"],
    vitals: { temperature: [36.8, 37.8], heartRate: [76, 94] },
  },
  {
    id: "asthma",
    weight: 6,
    level: [3, 3],
    age: [15, 44],
    complaints: ["Wheezing and breathlessness since night, uses inhaler daily", "Asthma flare with wheeze and tight chest"],
    vitals: { respiratoryRate: [22, 28], spo2: [93, 96], heartRate: [96, 116], temperature: [36.6, 37.4] },
  },
  {
    id: "dehydration",
    weight: 7,
    level: [3, 3],
    age: [18, 62],
    complaints: ["Vomiting and loose motions since yesterday, dry mouth, passing little urine", "Diarrhea and vomiting since night, very thirsty"],
    vitals: { systolic: [96, 108], heartRate: [104, 118], temperature: [37, 38] },
  },
  {
    id: "fracture",
    weight: 5,
    level: [3, 3],
    age: [17, 60],
    complaints: ["Fall from bike, right forearm swelling, cannot move wrist", "Fell on stairs, ankle swollen, unable to walk"],
    vitals: { painScore: [7, 9], heartRate: [92, 108] },
  },
  {
    id: "pneumonia",
    weight: 4,
    level: [3, 3],
    age: [40, 66],
    complaints: ["Fever with productive cough and breathlessness for 3 days", "High fever, cough with sputum, breathing difficulty"],
    vitals: { temperature: [38.5, 39.5], respiratoryRate: [22, 28], spo2: [92, 95], heartRate: [100, 118] },
  },
  {
    id: "acs",
    weight: 4,
    level: [1, 1],
    age: [46, 74],
    complaints: ["Chest pain 40 minutes, radiating to left arm, sweating", "Chest tightness since 1 hour, pain in left shoulder and sweating"],
    vitals: { systolic: [130, 165], heartRate: [96, 112], spo2: [94, 97], temperature: [36.7, 37.3], painScore: [8, 9] },
  },
  {
    id: "stroke",
    weight: 3,
    level: [1, 1],
    age: [55, 80],
    complaints: ["Face droop and slurred speech, right arm weakness since 1 hour", "Sudden one side weak, cannot speak clearly, face droop"],
    vitals: { systolic: [160, 190], heartRate: [84, 100], spo2: [95, 98], painScore: [0, 4] },
  },
  {
    id: "sepsis",
    weight: 3,
    level: [2, 2],
    age: [34, 78],
    complaints: ["High fever with confusion and passing little urine", "Fever with drowsiness and low urine output"],
    vitals: { systolic: [84, 98], heartRate: [112, 132], temperature: [39.2, 40.2], respiratoryRate: [22, 28] },
  },
  {
    id: "anaphylaxis",
    weight: 1.5,
    level: [1, 1],
    age: [16, 48],
    complaints: ["Throat swelling and hives after antibiotic, difficulty breathing", "Severe allergy after injection, throat closing and hives"],
    vitals: { systolic: [88, 100], heartRate: [120, 136], respiratoryRate: [26, 30], spo2: [89, 93] },
  },
  {
    id: "bleeding",
    weight: 2,
    level: [1, 1],
    age: [19, 55],
    complaints: ["Heavy bleeding from cut on hand, not stopping", "Uncontrolled bleeding from forearm wound after fall"],
    vitals: { systolic: [86, 100], heartRate: [108, 128], painScore: [4, 7] },
  },
  {
    id: "pregnancy",
    weight: 2,
    level: [3, 3],
    age: [21, 34],
    complaints: ["Pregnant, 7 months, lower abdominal pain and backache", "Pregnant, 8 months, stomach pain since morning"],
    vitals: { systolic: [104, 120], heartRate: [88, 100], painScore: [4, 6] },
    conditions: ["Pregnancy"],
  },
  {
    id: "child_fever",
    weight: 2,
    level: [4, 4],
    age: [2, 10],
    complaints: ["Child with fever and poor feeding, irritable", "Child with fever since last night, not eating"],
    vitals: { temperature: [38.2, 39.4], heartRate: [104, 126], respiratoryRate: [20, 26] },
  },
];

const PEOPLE: Array<{ name: string; sex: Sex }> = [
  { name: "Priya Sharma", sex: "F" },
  { name: "Rahul Verma", sex: "M" },
  { name: "Ananya Iyer", sex: "F" },
  { name: "Imran Sheikh", sex: "M" },
  { name: "Sunita Devi", sex: "F" },
  { name: "Vikram Singh", sex: "M" },
  { name: "Meera Nair", sex: "F" },
  { name: "Arjun Gupta", sex: "M" },
  { name: "Fatima Khan", sex: "F" },
  { name: "Suresh Kumar", sex: "M" },
  { name: "Divya Patel", sex: "F" },
  { name: "Manish Yadav", sex: "M" },
  { name: "Kavita Reddy", sex: "F" },
  { name: "Rohit Das", sex: "M" },
  { name: "Neha Joshi", sex: "F" },
  { name: "Ajay Mehta", sex: "M" },
  { name: "Pooja Rao", sex: "F" },
  { name: "Sanjay Mishra", sex: "M" },
];

const SERVICE_MINUTES: Record<TriageLevel, number> = { 1: 35, 2: 20, 3: 12, 4: 8, 5: 6 };

const rint = (rand: () => number, range: RangeNum): number => Math.round(range[0] + rand() * (range[1] - range[0]));

export interface CasePatient {
  id: string;
  name: string;
  age: number;
  sex: Sex;
  complaint: string;
  intake: Intake;
  trueLevel: TriageLevel;
  result: TriageResult;
  level: TriageLevel;
  department: string;
  arrival: number;
  serviceMin: number;
}

let uid = 0;

export function generateCases(count: number, seed: number): CasePatient[] {
  const rand = makeRng(seed);
  const totalWeight = ARCHETYPES.reduce((s, a) => s + a.weight, 0);
  const cases: CasePatient[] = [];

  for (let i = 0; i < count; i += 1) {
    let roll = rand() * totalWeight;
    let archetype = ARCHETYPES[ARCHETYPES.length - 1];
    for (const a of ARCHETYPES) {
      roll -= a.weight;
      if (roll <= 0) {
        archetype = a;
        break;
      }
    }

    const person = PEOPLE[Math.floor(rand() * PEOPLE.length)];
    const age = rint(rand, archetype.age);
    const complaint = archetype.complaints[Math.floor(rand() * archetype.complaints.length)];
    const vt = archetype.vitals;
    const conditions = [...(archetype.conditions ?? [])];
    if (age >= 45 && rand() < 0.18) conditions.push(rand() < 0.5 ? "Hypertension" : "Diabetes");

    const intake: Intake = {
      age,
      sex: person.sex,
      complaint,
      vitals: {
        systolic: rint(rand, vt.systolic ?? [112, 132]),
        diastolic: rint(rand, vt.diastolic ?? [70, 84]),
        heartRate: rint(rand, vt.heartRate ?? [72, 92]),
        respiratoryRate: rint(rand, vt.respiratoryRate ?? [14, 18]),
        spo2: rint(rand, vt.spo2 ?? [97, 99]),
        temperature: Math.round((vt.temperature ? vt.temperature[0] + rand() * (vt.temperature[1] - vt.temperature[0]) : 36.4 + rand() * 0.8) * 10) / 10,
        painScore: rint(rand, vt.painScore ?? [0, 3]),
        avpu: "A",
      },
      conditions,
    };
    if (archetype.id === "sepsis") intake.vitals.avpu = "V";

    const trueLevel = (archetype.level[0] + Math.floor(rand() * (archetype.level[1] - archetype.level[0] + 1))) as TriageLevel;
    const result = triage(intake);
    const level = result.level ?? 5;
    uid += 1;

    cases.push({
      id: `c-${seed}-${i}-${uid}`,
      name: person.name,
      age,
      sex: person.sex,
      complaint,
      intake,
      trueLevel,
      result,
      level,
      department: result.department,
      arrival: Math.round(rand() * 470),
      serviceMin: SERVICE_MINUTES[level],
    });
  }

  return cases;
}

export function makeWalkIn(): CasePatient {
  return generateCases(1, Math.floor(Math.random() * 1_000_000))[0];
}

export type Strategy = "fcfs" | "triage";

export interface QueueMetrics {
  avgWait: number;
  emergencyAvgWait: number;
  withinTarget: number;
  longest: number;
}

export interface HourlyPoint {
  minute: number;
  waiting: number;
  emergencies: number;
}

export interface StrategyRun {
  metrics: QueueMetrics;
  waitByLevel: number[];
  hourly: HourlyPoint[];
}

export interface Comparison {
  seed: number;
  count: number;
  fcfs: StrategyRun;
  triage: StrategyRun;
}

export function sortOrder<T extends Pick<CasePatient, "level" | "arrival">>(cases: T[], strategy: Strategy): T[] {
  return [...cases].sort((a, b) =>
    strategy === "fcfs" ? a.arrival - b.arrival : a.level - b.level || a.arrival - b.arrival
  );
}

function runStrategy(cases: CasePatient[], strategy: Strategy, doctors = 4): StrategyRun {
  const byArrival = [...cases].sort((a, b) => a.arrival - b.arrival);
  const free = new Array<number>(doctors).fill(0);
  const starts = new Map<string, number>();
  const waiting: CasePatient[] = [];
  let next = 0;

  const pick = () => {
    let best = 0;
    for (let i = 1; i < waiting.length; i += 1) {
      const a = waiting[i];
      const b = waiting[best];
      const better = strategy === "fcfs" ? a.arrival < b.arrival : a.level < b.level || (a.level === b.level && a.arrival < b.arrival);
      if (better) best = i;
    }
    return waiting.splice(best, 1)[0];
  };

  while (next < byArrival.length || waiting.length > 0) {
    // Every doctor that is free now (or at the moment of the next arrival) pulls the best patient waiting.
    let t = Math.min(...free);
    if (waiting.length === 0) t = Math.max(t, byArrival[next].arrival);
    while (next < byArrival.length && byArrival[next].arrival <= t) {
      waiting.push(byArrival[next]);
      next += 1;
    }
    if (waiting.length === 0) {
      // No one waiting yet: idle doctors until the first arrival.
      const arrival = byArrival[next].arrival;
      for (let d = 0; d < doctors; d += 1) free[d] = Math.max(free[d], arrival);
      t = arrival;
      while (next < byArrival.length && byArrival[next].arrival <= t) {
        waiting.push(byArrival[next]);
        next += 1;
      }
    }
    const patient = pick();
    let doctor = 0;
    for (let d = 1; d < doctors; d += 1) {
      if (free[d] < free[doctor]) doctor = d;
    }
    const start = Math.max(patient.arrival, free[doctor]);
    free[doctor] = start + patient.serviceMin;
    starts.set(patient.id, start);
  }

  const waits = byArrival.map((p) => (starts.get(p.id) ?? p.arrival) - p.arrival);
  const avgWait = waits.reduce((s, w) => s + w, 0) / Math.max(1, waits.length);

  const emergencies = cases.filter((p) => p.level <= 2);
  const emergencyWaits = emergencies.map((p) => (starts.get(p.id) ?? p.arrival) - p.arrival);
  const emergencyAvgWait = emergencyWaits.reduce((s, w) => s + w, 0) / Math.max(1, emergencies.length);
  const withinTarget = emergencies.filter((p) => {
    const wait = (starts.get(p.id) ?? p.arrival) - p.arrival;
    return wait <= (p.level === 1 ? 10 : 30);
  }).length;

  const waitByLevel: number[] = [];
  for (let level = 1; level <= 5; level += 1) {
    const group = cases.filter((p) => p.level === level);
    const groupWaits = group.map((p) => (starts.get(p.id) ?? p.arrival) - p.arrival);
    waitByLevel.push(groupWaits.length === 0 ? 0 : groupWaits.reduce((s, w) => s + w, 0) / groupWaits.length);
  }

  const hourly: HourlyPoint[] = [];
  for (let minute = 0; minute <= 480; minute += 15) {
    const waitingNow = cases.filter((p) => p.arrival <= minute && (starts.get(p.id) ?? 0) > minute);
    hourly.push({
      minute,
      waiting: waitingNow.length,
      emergencies: waitingNow.filter((p) => p.level <= 2).length,
    });
  }

  return {
    metrics: {
      avgWait,
      emergencyAvgWait,
      withinTarget: emergencies.length === 0 ? 100 : Math.round((withinTarget / emergencies.length) * 100),
      longest: waits.length === 0 ? 0 : Math.max(...waits),
    },
    waitByLevel,
    hourly,
  };
}

export function compareStrategies(count: number, seed: number): Comparison {
  const cases = generateCases(count, seed);
  return {
    seed,
    count,
    fcfs: runStrategy(cases, "fcfs"),
    triage: runStrategy(cases, "triage"),
  };
}

export interface AuditReport {
  total: number;
  emergencies: number;
  sensitivity: number;
  underTriage: number;
  overTriage: number;
  abstained: number;
  weightedCost: number;
  matrix: number[][];
  seed: number;
}

export function evaluateEngine(count: number, seed: number): AuditReport {
  const cases = generateCases(count, seed);
  const matrix: number[][] = Array.from({ length: 5 }, () => new Array<number>(5).fill(0));
  let emergencies = 0;
  let caught = 0;
  let under = 0;
  let over = 0;
  let nonEmergencies = 0;
  let abstainedCount = 0;

  for (const c of cases) {
    if (c.result.status === "abstained" || c.result.level === null) {
      abstainedCount += 1;
      if (c.trueLevel <= 2) {
        emergencies += 1;
        under += 1;
      }
      continue;
    }
    const engineLevel = c.result.level;
    matrix[c.trueLevel - 1][engineLevel - 1] += 1;
    if (c.trueLevel <= 2) {
      emergencies += 1;
      if (engineLevel <= 2) caught += 1;
      else under += 1;
    } else {
      nonEmergencies += 1;
      if (engineLevel <= 2) over += 1;
    }
  }

  const underPct = emergencies === 0 ? 0 : (under / emergencies) * 100;
  const overPct = nonEmergencies === 0 ? 0 : (over / nonEmergencies) * 100;

  return {
    total: count,
    emergencies,
    sensitivity: emergencies === 0 ? 100 : (caught / emergencies) * 100,
    underTriage: underPct,
    overTriage: overPct,
    abstained: abstainedCount,
    weightedCost: underPct * 20 + overPct,
    matrix,
    seed,
  };
}