import { Fragment, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, RefreshCw, ShieldCheck, Timer } from "lucide-react";
import { compareStrategies, evaluateEngine, type QueueMetrics } from "../lib/simulation";
import { clockLabel } from "../lib/format";
import { CountUp, Segment } from "../components/ui";

type SimTab = "day" | "audit";

const TOOLTIP_STYLE = {
  background: "var(--site-surface)",
  border: "1px solid var(--site-border)",
  borderRadius: 10,
  fontSize: 12,
  color: "var(--site-fg)",
  boxShadow: "var(--site-shadow)",
};

export default function Simulator() {
  const [tab, setTab] = useState<SimTab>("day");

  return (
    <section className="pad-section">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="eyebrow">Synthetic cohort · 4 doctors · 8-hour OPD</p>
          <h1 className="type-display mt-2">What if we sorted by need?</h1>
          <p className="type-body mt-3 max-w-xl text-muted">
            Replay an entire outpatient day twice — once first-come, first-served, once by triage level — and audit the
            engine against the cohort's hidden labels.
          </p>
        </div>
        <Segment<SimTab>
          label="Simulator view"
          value={tab}
          onChange={setTab}
          options={[
            { value: "day", label: "Day simulation", icon: Timer },
            { value: "audit", label: "Model audit", icon: ShieldCheck },
          ]}
        />
      </div>

      {tab === "day" ? <DaySimulation /> : <ModelAudit />}
    </section>
  );
}

function DaySimulation() {
  const [count, setCount] = useState(180);
  const [seed, setSeed] = useState(42);

  const comparison = useMemo(() => compareStrategies(count, seed), [count, seed]);

  const waitData = useMemo(
    () =>
      [1, 2, 3, 4, 5].map((level) => ({
        level: `L${level}`,
        fcfs: Math.round(comparison.fcfs.waitByLevel[level - 1]),
        triage: Math.round(comparison.triage.waitByLevel[level - 1]),
      })),
    [comparison]
  );

  const queueData = useMemo(
    () =>
      comparison.fcfs.hourly.map((point, index) => ({
        time: clockLabel(point.minute),
        fcfs: point.waiting,
        triage: comparison.triage.hourly[index].waiting,
      })),
    [comparison]
  );

  const emergencyBefore = Math.round(comparison.fcfs.metrics.emergencyAvgWait);
  const emergencyAfter = Math.round(comparison.triage.metrics.emergencyAvgWait);
  const averageBefore = Math.round(comparison.fcfs.metrics.avgWait);
  const averageAfter = Math.round(comparison.triage.metrics.avgWait);

  return (
    <div className="mt-6 space-y-5">
      <div className="card flex flex-wrap items-end gap-5 p-5">
        <div className="min-w-[230px] flex-1">
          <label htmlFor="cohort" className="label">
            Cohort size · <span className="num text-ink">{count}</span> walk-ins
          </label>
          <input
            id="cohort"
            type="range"
            min={100}
            max={400}
            step={20}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="range"
          />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-soft text-xs" onClick={() => setSeed(Math.floor(Math.random() * 8999) + 100)}>
            <RefreshCw size={14} /> New seed
          </button>
          <span className="chip font-mono">seed {seed}</span>
        </div>
        <p className="w-full text-xs text-muted">
          Every patient is generated, triaged and queued in your browser across 4 consultation rooms. Service time: L1 35
          min, L2 20, L3 12, L4 8, L5 6.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StrategyCard
          title="First come, first served"
          subtitle="The current government OPD reality"
          metrics={comparison.fcfs.metrics}
          accent="var(--site-muted)"
        />
        <StrategyCard
          title="Zenith triage order"
          subtitle="Level 1 first, then arrival time"
          metrics={comparison.triage.metrics}
          accent="var(--site-accent)"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-soft flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-sm"
      >
        <span className="text-muted">Across {count} synthetic walk-ins:</span>
        <span className="font-semibold text-l5">
          Emergency wait <span className="num">{emergencyBefore} → {emergencyAfter} min</span>
        </span>
        <span className="font-semibold text-accent">
          Within target <span className="num">{comparison.fcfs.metrics.withinTarget}% → {comparison.triage.metrics.withinTarget}%</span>
        </span>
        <span className="text-muted">
          All-patient average <span className="num">{averageBefore} → {averageAfter} min</span> — routine visits trade off.
        </span>
      </motion.div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="card p-4">
          <ChartHeader title="Average wait by level" note="minutes" />
          <div className="mt-3 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waitData} barGap={4} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
                <CartesianGrid stroke="var(--site-line-soft)" strokeDasharray="3 6" vertical={false} />
                <XAxis dataKey="level" tick={{ fill: "var(--site-muted)", fontSize: 11 }} axisLine={{ stroke: "var(--site-border)" }} tickLine={false} />
                <YAxis tick={{ fill: "var(--site-muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                <Tooltip
                  cursor={{ fill: "var(--site-accent-soft)" }}
                  contentStyle={TOOLTIP_STYLE}
                  labelStyle={{ color: "var(--site-muted)" }}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--site-muted)" }} iconType="circle" iconSize={8} />
                <Bar dataKey="fcfs" name="First come" fill="var(--site-muted)" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="triage" name="Triage order" fill="var(--site-accent)" radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4">
          <ChartHeader title="Patients waiting through the day" note="head-count every 15 min" />
          <div className="mt-3 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={queueData} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
                <CartesianGrid stroke="var(--site-line-soft)" strokeDasharray="3 6" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: "var(--site-muted)", fontSize: 10 }} axisLine={{ stroke: "var(--site-border)" }} tickLine={false} interval={5} />
                <YAxis tick={{ fill: "var(--site-muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={44} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: "var(--site-muted)" }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--site-muted)" }} iconType="circle" iconSize={8} />
                <Line type="monotone" dataKey="fcfs" name="First come" stroke="var(--site-muted)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="triage" name="Triage order" stroke="var(--site-accent)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StrategyCard({
  title,
  subtitle,
  metrics,
  accent,
}: {
  title: string;
  subtitle: string;
  metrics: QueueMetrics;
  accent: string;
}) {
  return (
    <div className="card p-5" style={{ borderColor: `color-mix(in srgb, ${accent} 34%, transparent)` }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted">{subtitle}</p>
        </div>
        <span className="mt-1 h-2 w-2 rounded-full" style={{ background: accent }} />
      </div>
      <p className="mt-4 flex items-baseline gap-1.5">
        <CountUp value={metrics.emergencyAvgWait} className="num text-4xl font-semibold" />
        <span className="text-sm font-medium text-muted">min emergency wait</span>
      </p>
      <dl className="mt-4 space-y-2 text-xs">
        <Row label="All-patient average wait" value={`${Math.round(metrics.avgWait)} min`} />
        <Row label="Emergencies within target" value={`${metrics.withinTarget}%`} />
        <Row label="Longest single wait" value={`${Math.round(metrics.longest)} min`} />
      </dl>
      <p className="mt-3 text-[11px] leading-relaxed text-muted">Target: L1 ≤ 10 min, L2 ≤ 30 min from arrival.</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-t border-line-soft pt-2">
      <dt className="text-muted">{label}</dt>
      <dd className="num text-ink">{value}</dd>
    </div>
  );
}

function ChartHeader({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <span className="text-[11px] uppercase tracking-[0.12em] text-muted">{note}</span>
    </div>
  );
}

function ModelAudit() {
  const [seed, setSeed] = useState(7);
  const report = useMemo(() => evaluateEngine(400, seed), [seed]);
  const maxCell = useMemo(() => Math.max(1, ...report.matrix.flat()), [report]);

  return (
    <div className="mt-6 space-y-5">
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <div className="flex-1">
          <p className="text-sm font-semibold">Audit the engine against hidden labels</p>
          <p className="mt-1 text-xs text-muted">
            400 synthetic intakes. The engine never sees the true level used to score it.
          </p>
        </div>
        <button type="button" className="btn btn-soft text-xs" onClick={() => setSeed(Math.floor(Math.random() * 8999) + 100)}>
          <RefreshCw size={14} /> Re-run audit
        </button>
        <span className="chip font-mono">seed {seed}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AuditStat label="Emergency sensitivity" value={report.sensitivity} suffix="%" tone="var(--site-accent)" note={`${report.emergencies} emergencies in cohort`} />
        <AuditStat label="Under-triage" value={report.underTriage} suffix="%" tone="var(--site-l1)" note="true L1–L2 sent to L3+" />
        <AuditStat label="Over-triage" value={report.overTriage} suffix="%" tone="var(--site-l3)" note="true L3–L5 sent to L1–L2" />
        <AuditStat label="Weighted index" value={report.weightedCost} suffix="" tone="var(--site-fg)" note="under × 20 + over" decimals={1} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="card p-5">
          <ChartHeader title="Confusion matrix" note="rows = hidden label · columns = engine" />
          <div className="mt-4 overflow-x-auto">
            <div className="grid min-w-[430px] gap-1" style={{ gridTemplateColumns: "72px repeat(5, minmax(0, 1fr))" }}>
              <span />
              {[1, 2, 3, 4, 5].map((l) => (
                <span key={l} className="text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  L{l}
                </span>
              ))}
              {report.matrix.map((row, r) => (
                <Fragment key={r}>
                  <span className="flex items-center text-[11px] text-muted">True L{r + 1}</span>
                  {row.map((value, c) => (
                    <MatrixCell key={c} value={value} max={maxCell} kind={r === c ? "hit" : c < r ? "over" : "under"} />
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: "color-mix(in srgb, var(--site-accent) 38%, transparent)" }} /> Match</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: "color-mix(in srgb, var(--site-l3) 38%, transparent)" }} /> Over-triage (safe)</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: "color-mix(in srgb, var(--site-l1) 42%, transparent)" }} /> Under-triage (danger)</span>
            <span className="text-muted">· {report.abstained} abstained</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-l3" />
              <p className="text-sm text-muted">
                Under-triage is the failure we optimise against. A missed emergency is weighted{" "}
                <span className="font-semibold text-ink">20×</span> an unnecessary escalation.
              </p>
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-semibold">How to read this</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li>Hidden labels are the archetype's true acuity, not a clinician review.</li>
              <li>Sensitivity = share of true L1–L2 that the engine flagged at L1–L2.</li>
              <li>The cohort is synthetic and tuned for the demo. It is not clinical validation.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuditStat({
  label,
  value,
  suffix,
  tone,
  note,
  decimals = 0,
}: {
  label: string;
  value: number;
  suffix: string;
  tone: string;
  note: string;
  decimals?: number;
}) {
  return (
    <div className="card p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="num mt-1.5 text-[26px] font-semibold leading-none" style={{ color: tone }}>
        <CountUp value={value} decimals={decimals} suffix={suffix} />
      </p>
      <p className="mt-1.5 text-xs text-muted">{note}</p>
    </div>
  );
}

function MatrixCell({ value, max, kind }: { value: number; max: number; kind: "hit" | "under" | "over" }) {
  const ratio = max > 0 ? value / max : 0;
  const background =
    kind === "hit"
      ? `color-mix(in srgb, var(--site-accent) ${Math.round((0.08 + ratio * 0.4) * 100)}%, transparent)`
      : kind === "under"
        ? `color-mix(in srgb, var(--site-l1) ${Math.round((0.1 + ratio * 0.55) * 100)}%, transparent)`
        : `color-mix(in srgb, var(--site-l3) ${Math.round((0.07 + ratio * 0.33) * 100)}%, transparent)`;
  return (
    <div
      className="num grid h-11 place-items-center rounded-md border border-line-soft text-xs"
      style={{ background: value === 0 ? "transparent" : background }}
      title={kind === "hit" ? "Match" : kind === "under" ? "Under-triage" : "Over-triage"}
    >
      {value > 0 ? value : ""}
    </div>
  );
}