import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { Activity, BarChart3, ListOrdered, Menu, Moon, ShieldCheck, Stethoscope, Sun, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { QueueProvider, ToastProvider, useQueue } from "./lib/store";
import Desk from "./screens/Desk";
import QueueScreen from "./screens/Queue";
import Audit from "./screens/Audit";

const Simulator = lazy(() => import("./screens/Simulator"));

const VIEW_IDS = ["desk", "queue", "simulator", "rulebook"] as const;
type ViewId = (typeof VIEW_IDS)[number];

const NAV: Array<{ id: ViewId; label: string; icon: LucideIcon }> = [
  { id: "desk", label: "Triage desk", icon: Stethoscope },
  { id: "queue", label: "Live queue", icon: ListOrdered },
  { id: "simulator", label: "Simulator", icon: BarChart3 },
  { id: "rulebook", label: "Rulebook", icon: ShieldCheck },
];

function readHash(): ViewId {
  const raw = window.location.hash.replace(/^#\/?/, "");
  return (VIEW_IDS as readonly string[]).includes(raw) ? (raw as ViewId) : "desk";
}

export default function App() {
  return (
    <ToastProvider>
      <QueueProvider>
        <Shell />
      </QueueProvider>
    </ToastProvider>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    try {
      localStorage.setItem("zenith-theme", theme);
    } catch (error) {}
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0B1A2B" : "#EAF2FA");
  }, [theme]);

  return (
    <button
      type="button"
      className="btn btn-soft !px-2.5 !py-2"
      aria-pressed={theme === "dark"}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}

function Shell() {
  const [view, setView] = useState<ViewId>(readHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduced = useReducedMotion();
  const queue = useQueue();
  const lenisRef = useRef<Lenis | null>(null);

  const emergencies = queue.patients.filter((p) => p.level <= 2).length;

  useEffect(() => {
    const onHash = () => setView(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (window.location.hash !== `#/${view}`) window.history.replaceState(null, "", `#/${view}`);
    setMenuOpen(false);
    lenisRef.current?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const go = (id: ViewId) => {
    if (id === view) {
      lenisRef.current?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
      setMenuOpen(false);
      return;
    }
    setView(id);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="aurora absolute inset-x-0 top-0 h-[520px]" />
      </div>

      <header className="site-header sticky top-0 z-50 border-b border-line">
        <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => go("desk")} className="flex shrink-0 items-center gap-3 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-field border border-line bg-accent-soft text-accent">
              <Activity size={18} />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[19px] font-medium tracking-[-0.015em]">Zenith Triage</span>
              <span className="mt-1.5 block font-mono text-[8.5px] uppercase tracking-[0.26em] text-muted">
                OPD command center
              </span>
            </span>
          </button>

          <nav className="ml-5 hidden items-center gap-0.5 md:flex" aria-label="Primary">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-field px-3 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.15em] transition-colors motion-fast ${
                    active ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-field border border-line bg-surface"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    <Icon size={13} className={active ? "text-accent" : ""} />
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => go("queue")}
              className="hidden items-center gap-2 rounded-pill border border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted transition-colors motion-fast hover:border-accent hover:text-ink sm:flex"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${queue.running ? "animate-blink bg-l5" : "bg-l3"}`} />
              <span className="num text-ink">{queue.patients.length}</span> waiting
              {emergencies > 0 && (
                <span className="font-semibold normal-case tracking-normal text-l1">
                  · {emergencies} emergency{emergencies === 1 ? "" : "s"}
                </span>
              )}
            </button>
            <span className="chip hidden !py-1.5 text-[9px] lg:inline-flex">Team 0973</span>
            <ThemeToggle />
            <button
              type="button"
              className="btn btn-ghost !p-2 md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-line bg-surface md:hidden"
              aria-label="Mobile"
            >
              <div className="space-y-1 px-4 py-3">
                {NAV.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => go(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-field border px-3 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.15em] ${
                        active ? "border-line bg-canvas text-ink" : "border-transparent text-muted"
                      }`}
                    >
                      <Icon size={14} className={active ? "text-accent" : ""} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="relative mx-auto w-full max-w-[1280px] flex-1 px-4 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          >
            <Screen view={view} go={go} />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function Screen({ view, go }: { view: ViewId; go: (id: ViewId) => void }) {
  if (view === "queue") return <QueueScreen />;
  if (view === "simulator")
    return (
      <Suspense fallback={<div className="pad-section text-sm text-muted">Loading simulator…</div>}>
        <Simulator />
      </Suspense>
    );
  if (view === "rulebook") return <Audit onNavigate={go} />;
  return <Desk />;
}