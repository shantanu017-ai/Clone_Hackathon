import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  Activity,
  AlertTriangle,
  Check,
  ClipboardCopy,
  Gauge,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  DEMO_CASES,
  LEVELS,
  triage,
  type Avpu,
  type Intake,
  type Sex,
  type TrailEntry,
  type TrailKind,
  type TriageLevel,
  type TriageResult,
  type Vitals,
} from "../lib/triage";
import { useQueue, useToast } from "../lib/store";

type VitalFieldKey = "systolic" | "diastolic" | "heartRate" | "respiratoryRate" | "spo2" | "temperature" | "painScore";

const VITAL_FIELDS: Array<{ key: VitalFieldKey; label: string; unit: string; placeholder: string; step?: string }> = [
  { key: "systolic", label: "Systolic BP", unit: "mmHg", placeholder: "120" },
  { key: "diastolic", label: "Diastolic BP", unit: "mmHg", placeholder: "80" },
  { key: "heartRate", label: "Heart rate", unit: "bpm", placeholder: "84" },
  { key: "respiratoryRate", label: "Resp. rate", unit: "/min", placeholder: "16" },
  { key: "spo2", label: "SpO₂", unit: "%", placeholder: "98" },
  { key: "temperature", label: "Temperature", unit: "°C", placeholder: "37.0", step: "0.1" },
  { key: "painScore", label: "Pain score", unit: "0–10", placeholder: "3" },
];

const EMPTY_VITALS: Record<VitalFieldKey, string> = {
  systolic: "",
  diastolic: "",
  heartRate: "",
  respiratoryRate: "",
  spo2: "",
  temperature: "",
  painScore: "",
};

const CONDITION_OPTIONS = ["Diabetes", "Hypertension", "Asthma", "Pregnancy", "Immunosuppressed"];

const TRAIL_META: Record<TrailKind, { icon: LucideIcon; label: string; color: string }> = {
  evidence: { icon: Sparkles, label: "Evidence", color: "var(--site-accent)" },
  vitals: { icon: Activity, label: "Vitals", color: "var(--site-l4)" },
  score: { icon: Gauge, label: "Score", color: "var(--site-fg)" },
  override: { icon: ShieldAlert, label: "Rule", color: "var(--site-l1)" },
  warning: { icon: AlertTriangle, label: "Warning", color: "var(--site-l3)" },
  abstain: { icon: AlertTriangle, label: "Abstain", color: "var(--site-l2)" },
};

const str = (n?: number) => (n === undefined ? "" : String(n));

export default function Desk() {
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<Sex>("M");
  const [complaint, setComplaint] = useState("");
  const [vitals, setVitals] = useState<Record<VitalFieldKey, string>>(EMPTY_VITALS);
  const [avpu, setAvpu] = useState<Avpu>("A");
  const [conditions, setConditions] = useState<string[]>([]);
  const [result, setResult] = useState<TriageResult | null>(null);
  const [seq, setSeq] = useState(0);
  const [error, setError] = useState("");
  const [override, setOverride] = useState<TriageLevel | "">("");

  const resultRef = useRef<HTMLDivElement>(null);
  const queue = useQueue();
  const toast = useToast();

  const engineLevel = result?.status === "triaged" ? result.level : null;
  const effectiveLevel: TriageLevel | null = override !== "" ? override : engineLevel;

  const revealResult = () => {
    if (window.innerWidth < 1280) {
      window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  };

  const toNum = (value: string): number | undefined => {
    if (value.trim() === "") return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const buildIntake = (): Intake | null => {
    const ageNum = Number(age);
    if (age.trim() === "" || !Number.isFinite(ageNum)) {
      setError("Enter the patient's age to run triage.");
      return null;
    }
    const filled = Object.values(vitals).filter((v) => v.trim() !== "").length;
    if (complaint.trim().length < 3 && filled < 2) {
      setError("Add a complaint, or at least two vital signs.");
      return null;
    }
    const v: Vitals = { avpu };
    for (const field of VITAL_FIELDS) {
      v[field.key] = toNum(vitals[field.key]);
    }
    return { age: ageNum, sex, complaint, vitals: v, conditions };
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const intake = buildIntake();
    if (!intake) return;
    setResult(triage(intake));
    setSeq((s) => s + 1);
    setOverride("");
    setError("");
    revealResult();
  };

  const loadDemo = (id: string) => {
    const demo = DEMO_CASES.find((d) => d.id === id);
    if (!demo) return;
    const intake = demo.intake;
    setAge(String(intake.age));
    setSex(intake.sex);
    setComplaint(intake.complaint);
    setVitals({
      systolic: str(intake.vitals.systolic),
      diastolic: str(intake.vitals.diastolic),
      heartRate: str(intake.vitals.heartRate),
      respiratoryRate: str(intake.vitals.respiratoryRate),
      spo2: str(intake.vitals.spo2),
      temperature: str(intake.vitals.temperature),
      painScore: str(intake.vitals.painScore),
    });
    setAvpu(intake.vitals.avpu ?? "A");
    setConditions([...intake.conditions]);
    setResult(triage(intake));
    setSeq((s) => s + 1);
    setOverride("");
    setError("");
    revealResult();
  };

  const reset = () => {
    setAge("");
    setSex("M");
    setComplaint("");
    setVitals(EMPTY_VITALS);
    setAvpu("A");
    setConditions([]);
    setResult(null);
    setOverride("");
    setError("");
  };

  const toggleCondition = (name: string) => {
    setConditions((current) => (current.includes(name) ? current.filter((c) => c !== name) : [...current, name]));
  };

  const sendToQueue = () => {
    if (!result || result.status !== "triaged" || !effectiveLevel) return;
    queue.addFromDesk({
      name: "Desk intake",
      age: result.intake.age,
      sex: result.intake.sex,
      complaint: result.intake.complaint || "No complaint recorded",
      department: result.department,
      level: effectiveLevel,
    });
    toast(`Added to the live queue · level ${effectiveLevel}`);
  };

  const copySummary = () => {
    if (!result) return;
    const text =
      result.status === "triaged"
        ? `Zenith Triage — ${result.summary}\nScore ${result.score} · confidence ${result.confidence}%\nRed flags: ${result.redFlags.map((f) => f.label).join(", ") || "none"}\nRules: ${result.rules.map((r) => r.id).join(", ") || "none"}`
        : `Zenith Triage — no level issued. Nurse review.\n${result.invalidReasons.join("\n")}`;
    navigator.clipboard.writeText(text).then(
      () => toast("Summary copied to clipboard"),
      () => toast("Clipboard is not available in this browser")
    );
  };

  return (
    <section className="pad-section">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="eyebrow">HC-01 · OPD command center</p>
          <h1 className="type-display mt-2">Triage desk</h1>
          <p className="type-body mt-3 max-w-xl text-muted">
            A 40-second intake becomes a level 1–5 priority, a department and the exact reasons — with hard rules that can
            only raise severity.
          </p>
        </div>
        <div className="flex max-w-xl flex-wrap gap-2">
          {DEMO_CASES.map((demo) => (
            <button key={demo.id} type="button" className="chip" onClick={() => loadDemo(demo.id)} title={demo.blurb}>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: demo.id === "bad-data" ? "var(--site-l2)" : demo.id === "fever" || demo.id === "abdomen" ? "var(--site-l3)" : "var(--site-l1)" }}
              />
              {demo.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
        <form onSubmit={submit} noValidate className="card h-fit p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="type-h2">Intake</h2>
            <span className="chip !py-1 text-[10px] uppercase tracking-[0.16em]">≈ 40 sec</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:max-w-sm">
            <div>
              <label htmlFor="age" className="label">Age</label>
              <input
                id="age"
                type="number"
                min={0}
                max={110}
                inputMode="numeric"
                className="field"
                placeholder="58"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="sex" className="label">Sex</label>
              <select id="sex" className="field" value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="complaint" className="label">Complaint · English or Hinglish</label>
            <textarea
              id="complaint"
              rows={3}
              className="field resize-none"
              placeholder="Chest pain for 40 minutes, radiating to left arm, sweating"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
            />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Vitals</p>
            <p className="text-[11px] text-muted">leave blank if not measured</p>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {VITAL_FIELDS.map((field) => (
              <div key={field.key}>
                <label htmlFor={`v-${field.key}`} className="label !mb-1 !text-[10px] !tracking-[0.08em]">
                  {field.label}
                </label>
                <div className="relative">
                  <input
                    id={`v-${field.key}`}
                    type="number"
                    inputMode="decimal"
                    step={field.step ?? "1"}
                    className="field !pr-11"
                    placeholder={field.placeholder}
                    value={vitals[field.key]}
                    onChange={(e) => setVitals((v) => ({ ...v, [field.key]: e.target.value }))}
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-muted">
                    {field.unit}
                  </span>
                </div>
              </div>
            ))}
            <div>
              <label htmlFor="avpu" className="label !mb-1 !text-[10px] !tracking-[0.08em]">Consciousness</label>
              <select id="avpu" className="field !px-2.5" value={avpu} onChange={(e) => setAvpu(e.target.value as Avpu)}>
                <option value="A">A · Alert</option>
                <option value="V">V · Voice</option>
                <option value="P">P · Pain</option>
                <option value="U">U · Unresponsive</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <p className="label">Known conditions</p>
            <div className="flex flex-wrap gap-2">
              {CONDITION_OPTIONS.map((name) => {
                const active = conditions.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={active}
                    className={`chip ${active ? "chip-active" : ""}`}
                    onClick={() => toggleCondition(name)}
                  >
                    {active && <Check size={12} />}
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="mt-4 flex items-center gap-2 text-sm text-l2" role="alert">
              <AlertTriangle size={14} /> {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" className="btn btn-primary flex-1 sm:flex-none">
              <Stethoscope size={16} /> Triage patient
            </button>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>

          <p className="mt-4 text-xs text-muted">
            Synthetic demo only. Every rule runs locally in your browser — no patient data leaves this page.
          </p>
        </form>

        <div ref={resultRef} className="min-w-0">
          <ResultPanel
            result={result}
            seq={seq}
            level={effectiveLevel}
            override={override}
            onOverrideChange={setOverride}
            onApplyOverride={() => {
              if (override !== "") toast(`Nurse override recorded · level ${override}`);
            }}
            onSend={sendToQueue}
            onCopy={copySummary}
            onFix={() => loadDemo("fever")}
          />
        </div>
      </div>
    </section>
  );
}

function ResultPanel({
  result,
  seq,
  level,
  override,
  onOverrideChange,
  onApplyOverride,
  onSend,
  onCopy,
  onFix,
}: {
  result: TriageResult | null;
  seq: number;
  level: TriageLevel | null;
  override: TriageLevel | "";
  onOverrideChange: (level: TriageLevel | "") => void;
  onApplyOverride: () => void;
  onSend: () => void;
  onCopy: () => void;
  onFix: () => void;
}) {
  if (!result) return <IdleMonitor />;

  if (result.status === "abstained" || level === null) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
        <div className="h-1 w-full bg-l2" />
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--site-l2) 9%, transparent)" }}>
              <AlertTriangle size={20} className="text-l2" />
            </span>
            <div>
              <p className="eyebrow" style={{ color: "var(--site-l2)" }}>Abstained</p>
              <h2 className="type-h2 mt-1">No level issued — nurse review</h2>
            </div>
          </div>
          <p className="type-body mt-4 text-muted">
            Impossible or unsafe readings are not scored. The engine hands the patient to a human instead of guessing.
          </p>
          <ul className="mt-4 space-y-2">
            {result.invalidReasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2.5 rounded-field border border-line-soft bg-canvas px-3 py-2.5 text-sm text-ink">
                <AlertTriangle size={14} className="mt-0.5 shrink-0 text-l2" />
                {reason}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn btn-soft" onClick={onFix}>
              Load a valid example
            </button>
            <span className="self-center text-xs text-muted">Fix the readings above, then triage again.</span>
          </div>
        </div>
      </motion.div>
    );
  }

  const info = LEVELS[level];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={seq}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="card overflow-hidden"
      >
        <div className="h-1 w-full" style={{ background: info.color }} />
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="flex items-center gap-4">
              <div
                className="grid h-[104px] w-[104px] shrink-0 place-items-center rounded-full border-2"
                style={{
                  borderColor: info.color,
                  background: `color-mix(in srgb, ${info.color} 8%, transparent)`,
                  boxShadow: `0 18px 40px -28px ${info.color}`,
                }}
              >
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: info.color }}>
                    Level
                  </p>
                  <p className="num text-[46px] font-semibold leading-none" style={{ color: info.color }}>
                    {level}
                  </p>
                </div>
              </div>
              <div>
                <p className="eyebrow" style={{ color: info.color }}>{info.label}</p>
                <h2 className="type-h2 mt-1">{result.department}</h2>
                <p className="mt-1 text-sm text-muted">
                  {level === 1 ? "Resus bay now" : `Doctor within ${info.waitMin} min`}
                </p>
              </div>
            </div>
            <div className="w-full max-w-[190px]">
              <p className="label !mb-1.5">Confidence</p>
              <div className="h-1.5 overflow-hidden rounded-pill bg-canvas">
                <motion.div
                  className="h-full rounded-pill bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence ?? 0}%` }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              </div>
              <p className="num mt-1.5 text-xs text-muted">
                {result.confidence}% · score {result.score}
              </p>
            </div>
          </div>

          {override !== "" && result.level !== override && (
            <p className="mt-4 rounded-field border px-3 py-2 text-xs text-l3" style={{ borderColor: "color-mix(in srgb, var(--site-l3) 34%, transparent)", background: "color-mix(in srgb, var(--site-l3) 7%, transparent)" }}>
              Nurse override active — showing level {override} against the engine's level {result.level}.
            </p>
          )}

          {result.rules.length > 0 && (
            <div
              className="mt-4 flex flex-wrap items-center gap-2 rounded-field px-3 py-2.5"
              style={{ border: "1px solid color-mix(in srgb, var(--site-l1) 26%, transparent)", background: "color-mix(in srgb, var(--site-l1) 6%, transparent)" }}
            >
              <ShieldAlert size={15} className="shrink-0 text-l1" />
              <p className="text-xs text-ink">
                {result.rules.length} hard rule{result.rules.length > 1 ? "s" : ""} fired:{" "}
                <span className="font-mono text-[11px] text-l1">{result.rules.map((r) => r.id).join(" · ")}</span>
              </p>
            </div>
          )}

          {result.redFlags.length > 0 && (
            <div className="mt-4">
              <p className="label !mb-2">Red-flag symptoms</p>
              <div className="flex flex-wrap gap-2">
                {result.redFlags.map((flag) => (
                  <span
                    key={flag.id}
                    className="chip !py-1"
                    style={{
                      borderColor: "color-mix(in srgb, var(--site-l1) 26%, transparent)",
                      color: "var(--site-l1)",
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-l1" />
                    {flag.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Reasoning trail</h3>
              <span className="text-[11px] text-muted">{result.trail.length} steps · fully auditable</span>
            </div>
            <ol className="mt-2">
              {result.trail.map((entry, index) => (
                <TrailRow key={`${seq}-${index}-${entry.title}`} entry={entry} index={index} />
              ))}
            </ol>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button type="button" className="btn btn-primary" onClick={onSend}>
              <Send size={15} /> Send to live queue
            </button>
            <button type="button" className="btn btn-soft" onClick={onCopy}>
              <ClipboardCopy size={15} /> Copy summary
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <label htmlFor="override" className="text-xs text-muted">Nurse override</label>
            <select
              id="override"
              className="field !w-auto !py-1.5 !text-xs"
              value={override}
              onChange={(e) => onOverrideChange(e.target.value === "" ? "" : (Number(e.target.value) as TriageLevel))}
            >
              <option value="">Engine choice (L{result.level})</option>
              {([1, 2, 3, 4, 5] as TriageLevel[]).map((l) => (
                <option key={l} value={l}>
                  Level {l} · {LEVELS[l].label}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-ghost !px-3 !py-1.5 text-xs" onClick={onApplyOverride} disabled={override === ""}>
              Apply
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function TrailRow({ entry, index }: { entry: TrailEntry; index: number }) {
  const meta = TRAIL_META[entry.kind];
  const Icon = meta.icon;
  return (
    <motion.li
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.035, 0.4), duration: 0.25 }}
      className="flex items-start gap-3 border-t border-line-soft py-2.5 first:border-t-0"
    >
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${meta.color} 9%, transparent)`, color: meta.color }}>
        <Icon size={13} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-ink">{entry.title}</p>
        <p className="text-xs text-muted">{entry.detail}</p>
      </div>
      {entry.delta !== undefined && (
        <span className="num shrink-0 rounded-pill px-2 py-0.5 text-[11px] font-semibold" style={{ color: meta.color, background: `color-mix(in srgb, ${meta.color} 9%, transparent)` }}>
          +{entry.delta}
        </span>
      )}
    </motion.li>
  );
}

function IdleMonitor() {
  const pathRef = useRef<SVGPathElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const path = pathRef.current;
    if (!path || reduced) return;
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: `${Math.max(28, length * 0.2)} ${length}`, strokeDashoffset: length * 0.2 });
    const tween = gsap.to(path, { strokeDashoffset: -length, duration: 3.8, ease: "none", repeat: -1 });
    return () => {
      tween.kill();
    };
  }, [reduced]);

  const trace = "M0 70 H88 l10 -8 8 20 8 -56 10 74 10 -48 8 18 H232 l10 -8 8 20 8 -56 10 74 10 -48 8 18 H424 l10 -8 8 20 8 -56 10 74 10 -48 8 18 H640";

  return (
    <div className="card overflow-hidden p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Monitor</p>
        <span className="chip !py-1 text-[10px] uppercase tracking-[0.16em]">
          <span className="h-1.5 w-1.5 animate-blink rounded-full bg-l5" /> Standby
        </span>
      </div>
      <div className="mt-4 rounded-field border border-line-soft bg-canvas p-3">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-muted">
          <span>Lead II</span>
          <span>25 mm/s</span>
        </div>
        <svg viewBox="0 0 640 110" className="mt-1 h-[92px] w-full" aria-hidden="true">
          <path d={trace} fill="none" stroke="var(--site-border)" strokeWidth="1.2" />
          <path ref={pathRef} d={trace} fill="none" stroke="var(--site-accent)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <h2 className="type-h2 mt-5">No intake yet</h2>
      <p className="type-body mt-2 text-muted">
        Load the chest-pain demo, or fill the form. The engine returns a level, a department, and every point it used.
      </p>
      <ol className="mt-5 space-y-2.5 text-sm text-muted">
        <li className="flex gap-2.5"><span className="font-mono text-accent">01</span> Detect 30+ red-flag phrases in English and Hinglish.</li>
        <li className="flex gap-2.5"><span className="font-mono text-accent">02</span> Score vitals, age and history on a 0–30+ scale.</li>
        <li className="flex gap-2.5"><span className="font-mono text-accent">03</span> Hard rules can escalate; unsafe data abstains to a nurse.</li>
      </ol>
    </div>
  );
}