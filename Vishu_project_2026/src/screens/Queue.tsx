import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownUp, CheckCircle2, Pause, Play, RotateCcw, Stethoscope, UserPlus, Users } from "lucide-react";
import { LEVELS } from "../lib/triage";
import { useQueue, useToast } from "../lib/store";
import { clockLabel, tokenLabel, waitLabel } from "../lib/format";
import { LevelBadge, Segment, Stat } from "../components/ui";

type Strategy = "triage" | "fcfs";

export default function QueueScreen() {
  const queue = useQueue();
  const toast = useToast();

  const emergencies = queue.patients.filter((p) => p.level <= 2).length;
  const longest = queue.patients.reduce((max, p) => Math.max(max, queue.clock - p.arrivedAt), 0);
  const next = queue.sorted[0];

  const callNext = () => {
    if (!next) {
      toast("Queue is empty — reset the demo to refill it");
      return;
    }
    queue.callNext();
    toast(`Now serving ${tokenLabel(next.token)} · ${next.name} · L${next.level}`);
  };

  return (
    <section className="pad-section">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="eyebrow">Live queue · 2 doctors on shift</p>
          <h1 className="type-display mt-2">OPD waiting room</h1>
          <p className="type-body mt-3 max-w-xl text-muted">
            Switch between arrival order and urgency order. The list reorders in place, so a chest pain can overtake twelve
            mild cases in front of you.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip !py-1.5 font-mono text-ink" title="Simulated OPD clock">{clockLabel(queue.clock)}</span>
          <Segment<Strategy>
            label="Queue sort order"
            value={queue.strategy}
            onChange={queue.setStrategy}
            options={[
              { value: "triage", label: "Urgency order", icon: ArrowDownUp },
              { value: "fcfs", label: "Arrival order", icon: Users },
            ]}
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="In queue" value={queue.patients.length} sub="walk-ins waiting" />
        <Stat label="Emergencies" value={emergencies} sub="level 1–2 waiting" tone={emergencies > 0 ? "var(--site-l1)" : undefined} />
        <Stat label="Longest wait" value={waitLabel(longest)} sub="oldest arrival" />
        <Stat label="Seen" value={queue.seen} sub="this session" />
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          <button type="button" className="btn btn-soft !px-3 !py-2 text-xs" onClick={queue.toggleRunning}>
            {queue.running ? <Pause size={14} /> : <Play size={14} />}
            {queue.running ? "Pause clock" : "Run clock"}
          </button>
          <button
            type="button"
            className="btn btn-soft !px-3 !py-2 text-xs"
            onClick={() => {
              queue.addWalkIn();
              toast("Walk-in added to the queue");
            }}
          >
            <UserPlus size={14} /> Add walk-in
          </button>
          <button type="button" className="btn btn-primary !px-3 !py-2 text-xs" onClick={callNext} disabled={!next}>
            <Stethoscope size={14} /> Call next
          </button>
          <button
            type="button"
            className="btn btn-ghost !px-3 !py-2 text-xs"
            onClick={() => {
              queue.reset();
              toast("Queue reset to 09:00");
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
          <button
            type="button"
            className={`chip ml-auto !py-1.5 ${queue.auto ? "chip-active" : ""}`}
            aria-pressed={queue.auto}
            onClick={queue.toggleAuto}
          >
            {queue.auto ? "Auto walk-ins on" : "Auto walk-ins off"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line-soft bg-canvas px-4 py-2 text-[11px] text-muted">
          <ArrowDownUp size={12} className="text-accent" />
          {queue.strategy === "triage" ? "Sorted by urgency, then arrival — level 1 first." : "Sorted by arrival only — first come, first served."}
          {next && (
            <span className="ml-auto text-ink">
              Next up: <span className="num">{tokenLabel(next.token)}</span> {next.name} · <span className="num">L{next.level}</span>
            </span>
          )}
        </div>

        {queue.lastServed && (
          <div className="flex flex-wrap items-center gap-3 border-b border-line-soft bg-accent-softer px-4 py-2.5 text-xs">
            <Stethoscope size={14} className="text-accent" />
            <span className="font-semibold text-ink">
              Now serving {tokenLabel(queue.lastServed.token)} — {queue.lastServed.name}
            </span>
            <LevelBadge level={queue.lastServed.level} compact />
            <span className="text-muted">waited {waitLabel(queue.lastServed.waited)}</span>
          </div>
        )}

        <div className="hidden grid-cols-[56px_180px_minmax(0,1fr)_140px_90px_70px] gap-3 border-b border-line px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted sm:grid">
          <span>Token</span>
          <span>Patient</span>
          <span>Complaint</span>
          <span>Department</span>
          <span>Priority</span>
          <span className="text-right">Waited</span>
        </div>

        {queue.patients.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CheckCircle2 size={30} className="mx-auto text-l5" />
            <p className="mt-3 text-sm font-semibold text-ink">Queue cleared</p>
            <p className="mt-1 text-xs text-muted">Every waiting patient has been called. Reset to refill the demo.</p>
            <button type="button" className="btn btn-soft mt-4 text-xs" onClick={queue.reset}>
              Restart demo queue
            </button>
          </div>
        ) : (
          <ul>
            <AnimatePresence initial={false}>
              {queue.sorted.map((p) => {
                const wait = queue.clock - p.arrivedAt;
                const target = p.level === 1 ? 5 : LEVELS[p.level].waitMin;
                const over = wait > target;
                return (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ layout: { type: "spring", stiffness: 420, damping: 36 }, duration: 0.22 }}
                    className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0 sm:grid-cols-[56px_180px_minmax(0,1fr)_140px_90px_70px]"
                    style={{ background: p.level <= 2 ? `color-mix(in srgb, ${LEVELS[p.level].color} 7%, transparent)` : undefined }}
                  >
                    <span className="num text-sm text-muted">{tokenLabel(p.token)}</span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {p.name} <span className="font-normal text-muted">· {p.age}{p.sex}</span>
                      </p>
                      <p className="truncate text-[11px] text-muted sm:hidden">{p.complaint}</p>
                    </div>
                    <p className="hidden truncate text-xs text-muted sm:block">{p.complaint}</p>
                    <p className="hidden truncate text-xs text-muted sm:block">{p.department}</p>
                    <div className="hidden sm:block">
                      <LevelBadge level={p.level} compact />
                    </div>
                    <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:justify-end">
                      <span className="sm:hidden">
                        <LevelBadge level={p.level} compact />
                      </span>
                      <span className={`num text-xs ${over ? "font-semibold text-l1" : "text-muted"}`} title={over ? "Beyond the target wait" : "Within target"}>
                        {waitLabel(wait)}
                      </span>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <p className="mt-4 text-xs text-muted">
        2 doctors · targets: L1 now, L2 10 min, L3 30 min, L4 60 min, L5 2 h. The clock advances one OPD minute every 1.2 s
        while running.
      </p>
    </section>
  );
}