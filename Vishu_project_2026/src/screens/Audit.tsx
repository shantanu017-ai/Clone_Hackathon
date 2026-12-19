import { Fragment, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Calculator,
  Check,
  ClipboardList,
  Gauge,
  Info,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Zap,
} from "lucide-react";
import { ABSTAIN_RULES, LEVELS, RULEBOOK, SCORE_TABLE, type TriageLevel } from "../lib/triage";
import { LevelBadge, Segment } from "../components/ui";

type Filter = "escalation" | "abstain" | "scoring";

const PIPELINE = [
  { icon: ClipboardList, title: "Intake", note: "form + free text" },
  { icon: ShieldCheck, title: "Validate", note: "range + consistency" },
  { icon: Search, title: "Detect", note: "30+ red flags" },
  { icon: Gauge, title: "Score", note: "vitals + age + history" },
  { icon: Zap, title: "Override", note: "hard rules win" },
  { icon: Stethoscope, title: "Route", note: "level + department" },
];

export default function Audit({ onNavigate }: { onNavigate: (view: "simulator" | "queue" | "desk") => void }) {
  const [filter, setFilter] = useState<Filter>("escalation");
  const [missed, setMissed] = useState(4);
  const [over, setOver] = useState(44);
  const [multiplier, setMultiplier] = useState(20);

  const weighted = missed * multiplier + over;

  return (
    <section className="pad-section">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="eyebrow">Transparency · every decision is inspectable</p>
          <h1 className="type-display mt-2">The rulebook</h1>
          <p className="type-body mt-3 max-w-xl text-muted">
            No hidden weights. {RULEBOOK.length} hard escalation rules, {ABSTAIN_RULES.length} abstain checks and one
            additive score you can read line by line.
          </p>
        </div>
        <button type="button" className="btn btn-soft text-xs" onClick={() => onNavigate("simulator")}>
          <ShieldCheck size={14} /> Run the model audit
        </button>
      </div>

      <div className="card mt-6 p-4">
        <div className="flex flex-wrap items-stretch gap-2">
          {PIPELINE.map((step, index) => (
            <Fragment key={step.title}>
              <div className="flex min-w-[118px] flex-1 items-center gap-2.5 rounded-field border border-line-soft bg-canvas px-3 py-2.5">
                <step.icon size={15} className="shrink-0 text-accent" />
                <div>
                  <p className="text-xs font-semibold text-ink">{step.title}</p>
                  <p className="text-[10px] leading-tight text-muted">{step.note}</p>
                </div>
              </div>
              {index < PIPELINE.length - 1 && (
                <ArrowRight size={14} className="hidden shrink-0 self-center text-muted sm:block" />
              )}
            </Fragment>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-muted">
          Unsafe data leaves the pipeline at step 2 and goes straight to a nurse — it is never scored.
        </p>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="type-h2">Five levels</h2>
          <span className="text-[11px] uppercase tracking-[0.14em] text-muted">ESI-style · 6-hour review window</span>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
          {([1, 2, 3, 4, 5] as TriageLevel[]).map((level) => {
            const info = LEVELS[level];
            return (
              <div key={level} className="card p-4" style={{ borderColor: `color-mix(in srgb, ${info.color} 30%, transparent)` }}>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: info.color }} />
                  <span className="font-mono text-[11px] text-muted">L{level}</span>
                </div>
                <p className="mt-2 text-sm font-semibold">{info.label}</p>
                <p className="num mt-0.5 text-xs" style={{ color: info.color }}>
                  {level === 1 ? "Resus now" : `Within ${info.waitMin} min`}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-muted">{info.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="type-h2">Inside the engine</h2>
        <Segment<Filter>
          label="Rulebook filter"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "escalation", label: `Escalation · ${RULEBOOK.length}`, icon: ShieldAlert },
            { value: "abstain", label: "Abstain", icon: Ban },
            { value: "scoring", label: "Scoring", icon: Gauge },
          ]}
        />
      </div>

      <motion.div key={filter} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="mt-4">
        {filter === "escalation" && (
          <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {RULEBOOK.map((rule) => (
              <div key={rule.id} className="card p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted">{rule.id}</span>
                  <LevelBadge level={rule.level} compact />
                </div>
                <p className="mt-2 text-sm font-semibold">{rule.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{rule.detail}</p>
              </div>
            ))}
          </div>
        )}

        {filter === "abstain" && (
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="card p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Ban size={15} className="text-l2" /> Abstain triggers
              </h3>
              <p className="mt-1 text-xs text-muted">Any one of these stops scoring. A guess is more dangerous than a referral.</p>
              <ul className="mt-4 space-y-2">
                {ABSTAIN_RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5 rounded-field border border-line-soft bg-canvas px-3 py-2 text-sm text-ink">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0 text-l2" />
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-semibold">What the nurse sees</h3>
              <ol className="mt-3 space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-accent">01</span>
                  <span className="text-muted"><span className="text-ink">Reject.</span> The reading is marked impossible, not uncertain.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-accent">02</span>
                  <span className="text-muted"><span className="text-ink">Explain.</span> The exact field and its valid range are shown.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-accent">03</span>
                  <span className="text-muted"><span className="text-ink">Hand over.</span> No queue position is issued until the intake is fixed.</span>
                </li>
              </ol>
              <p className="mt-4 rounded-field border px-3 py-2.5 text-xs text-l2" style={{ borderColor: "color-mix(in srgb, var(--site-l2) 34%, transparent)", background: "color-mix(in srgb, var(--site-l2) 7%, transparent)" }}>
                No level is invented. The patient stays at the desk until a human decides.
              </p>
            </div>
          </div>
        )}

        {filter === "scoring" && (
          <div className="space-y-4">
            <div className="card flex flex-wrap items-center gap-2 px-4 py-3 text-xs">
              <span className="text-muted">Score bands:</span>
              {["0–3 → L5", "4–7 → L4", "8–12 → L3", "13–19 → L2", "20+ → L1"].map((band) => (
                <span key={band} className="chip !py-1 font-mono">{band}</span>
              ))}
            </div>
            <div className="card divide-y divide-line-soft">
              {SCORE_TABLE.map((row) => (
                <div key={row.metric} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="w-44 shrink-0">
                    <p className="text-sm font-medium text-ink">{row.metric}</p>
                    <p className="text-[11px] text-muted">{row.unit}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {row.bands.map((band) => (
                      <span key={`${row.metric}-${band.range}`} className="rounded-pill border border-line-soft bg-canvas px-2 py-0.5 text-[11px] text-muted">
                        <span className="text-ink">{band.range}</span> · {band.points} pt
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted">
              Complaint phrases add their own weights (2–6 points each). The score is additive; the level is the higher of
              the score band and any fired rule.
            </p>
          </div>
        )}
      </motion.div>

      <div className="card mt-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Scale size={16} className="text-accent" /> Why asymmetric cost
            </h2>
            <p className="mt-1 text-xs text-muted">Move the sliders to see how the objective penalises a missed emergency.</p>
          </div>
          <button type="button" className="btn btn-soft text-xs" onClick={() => onNavigate("simulator")}>
            <Calculator size={14} /> Run the audit
          </button>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <SliderRow id="missed" label="Missed emergencies" value={missed} min={0} max={15} onChange={setMissed} />
          <SliderRow id="over" label="Over-triaged patients" value={over} min={0} max={80} step={2} onChange={setOver} />
          <SliderRow id="mult" label="Penalty multiplier" value={multiplier} min={5} max={50} step={5} suffix="×" onChange={setMultiplier} />
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
          <CostTile label="Missed × penalty" value={`${missed} × ${multiplier}`} sub={`${missed * multiplier} points`} />
          <span className="hidden text-center text-muted sm:block">+</span>
          <CostTile label="Over-triage" value={`${over}`} sub="1 point each" />
          <span className="hidden text-center text-muted sm:block">=</span>
          <CostTile label="Weighted cost" value={`${weighted}`} sub="lower is better" accent />
        </div>

        <p className="mt-3 text-xs text-muted">
          One missed emergency costs {multiplier} over-triages. That is why the engine escalates when it is unsure, and why
          abstention beats a confident wrong answer.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles size={15} className="text-accent" /> Rules, not a black box
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-accent" /> Every point and override is shown with its evidence.</li>
            <li className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-accent" /> Same intake gives the same level — repeatable in a corridor.</li>
            <li className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-accent" /> No training set, no API key, no network call in the loop.</li>
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Info size={15} className="text-l3" /> What this demo is not
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm text-muted">
            <li className="flex gap-2"><Users size={14} className="mt-0.5 shrink-0 text-l3" /> Not a medical device and not clinically validated.</li>
            <li className="flex gap-2"><Users size={14} className="mt-0.5 shrink-0 text-l3" /> Not real patient data — every case is synthetic.</li>
            <li className="flex gap-2"><Users size={14} className="mt-0.5 shrink-0 text-l3" /> Not autonomous: a nurse can always override.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function SliderRow({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  suffix = "",
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-medium text-muted">{label}</label>
        <span className="num text-sm font-semibold text-ink">
          {value}
          {suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-2"
      />
    </div>
  );
}

function CostTile({ label, value, sub, accent = false }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className="rounded-field border border-line-soft bg-canvas px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className={`num mt-1 text-xl font-semibold ${accent ? "text-accent" : "text-ink"}`}>{value}</p>
      <p className="text-[11px] text-muted">{sub}</p>
    </div>
  );
}