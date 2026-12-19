import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { generateCases, makeWalkIn } from "./simulation";
import type { Sex, TriageLevel } from "./triage";

/* ---------------------------------- toast --------------------------------- */

interface ToastItem {
  id: number;
  message: string;
}

const ToastContext = createContext<(message: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timer = useRef<number | null>(null);
  const counter = useRef(0);

  const show = useCallback((message: string) => {
    counter.current += 1;
    setToast({ id: counter.current, message });
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-field border border-line bg-surface px-4 py-2.5 shadow-float"
              role="status"
            >
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span className="text-sm text-ink">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/* ---------------------------------- queue --------------------------------- */

export interface QueuePatient {
  id: string;
  token: number;
  name: string;
  age: number;
  sex: Sex;
  complaint: string;
  department: string;
  level: TriageLevel;
  arrivedAt: number;
}

export interface NewPatient {
  name: string;
  age: number;
  sex: Sex;
  complaint: string;
  department: string;
  level: TriageLevel;
}

type Strategy = "triage" | "fcfs";

interface QueueState {
  patients: QueuePatient[];
  clock: number;
  running: boolean;
  strategy: Strategy;
  seen: number;
  nextToken: number;
  auto: boolean;
  lastServed: { token: number; name: string; level: TriageLevel; waited: number } | null;
}

const START_CLOCK = 60;

export function sortQueue<T extends { level: TriageLevel; arrivedAt: number }>(patients: T[], strategy: Strategy): T[] {
  return [...patients].sort((a, b) =>
    strategy === "fcfs" ? a.arrivedAt - b.arrivedAt : a.level - b.level || a.arrivedAt - b.arrivedAt
  );
}

function buildInitial(): QueueState {
  const cases = generateCases(16, 21);
  const patients: QueuePatient[] = cases.map((c, i) => ({
    id: `init-${i}-${c.id}`,
    token: i + 1,
    name: c.name,
    age: c.age,
    sex: c.sex,
    complaint: c.complaint,
    department: c.department,
    level: c.level,
    arrivedAt: START_CLOCK - Math.round(Math.max(3, 46 - i * 2.8)),
  }));
  return {
    patients,
    clock: START_CLOCK,
    running: false,
    strategy: "triage",
    seen: 0,
    nextToken: 17,
    auto: true,
    lastServed: null,
  };
}

type QueueAction =
  | { type: "TICK" }
  | { type: "SET_STRATEGY"; strategy: Strategy }
  | { type: "TOGGLE_RUN" }
  | { type: "TOGGLE_AUTO" }
  | { type: "CALL_NEXT" }
  | { type: "ADD"; patient: NewPatient }
  | { type: "RESET" };

function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case "TICK":
      return { ...state, clock: state.clock + 1 };
    case "SET_STRATEGY":
      return { ...state, strategy: action.strategy };
    case "TOGGLE_RUN":
      return { ...state, running: !state.running };
    case "TOGGLE_AUTO":
      return { ...state, auto: !state.auto };
    case "CALL_NEXT": {
      if (state.patients.length === 0) return state;
      const next = sortQueue(state.patients, state.strategy)[0];
      return {
        ...state,
        patients: state.patients.filter((p) => p.id !== next.id),
        seen: state.seen + 1,
        lastServed: {
          token: next.token,
          name: next.name,
          level: next.level,
          waited: state.clock - next.arrivedAt,
        },
      };
    }
    case "ADD": {
      const token = state.nextToken;
      return {
        ...state,
        nextToken: token + 1,
        patients: [
          ...state.patients,
          {
            ...action.patient,
            id: `q-${token}-${state.clock}-${Math.random().toString(36).slice(2, 7)}`,
            token,
            arrivedAt: state.clock,
          },
        ],
      };
    }
    case "RESET":
      return buildInitial();
    default:
      return state;
  }
}

interface QueueContextValue extends QueueState {
  sorted: QueuePatient[];
  setStrategy: (strategy: Strategy) => void;
  toggleRunning: () => void;
  toggleAuto: () => void;
  callNext: () => void;
  addWalkIn: () => void;
  addFromDesk: (patient: NewPatient) => void;
  reset: () => void;
}

const QueueContext = createContext<QueueContextValue | null>(null);

export function useQueue(): QueueContextValue {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error("useQueue must be used inside QueueProvider");
  return ctx;
}

export function QueueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(queueReducer, undefined, buildInitial);

  useEffect(() => {
    if (!state.running) return;
    const id = window.setInterval(() => dispatch({ type: "TICK" }), 1200);
    return () => window.clearInterval(id);
  }, [state.running]);

  useEffect(() => {
    if (!state.running || !state.auto) return;
    const id = window.setInterval(() => {
      const c = makeWalkIn();
      dispatch({
        type: "ADD",
        patient: { name: c.name, age: c.age, sex: c.sex, complaint: c.complaint, department: c.department, level: c.level },
      });
    }, 16000);
    return () => window.clearInterval(id);
  }, [state.running, state.auto]);

  const sorted = useMemo(() => sortQueue(state.patients, state.strategy), [state.patients, state.strategy]);

  const value = useMemo<QueueContextValue>(
    () => ({
      ...state,
      sorted,
      setStrategy: (strategy) => dispatch({ type: "SET_STRATEGY", strategy }),
      toggleRunning: () => dispatch({ type: "TOGGLE_RUN" }),
      toggleAuto: () => dispatch({ type: "TOGGLE_AUTO" }),
      callNext: () => dispatch({ type: "CALL_NEXT" }),
      addWalkIn: () => {
        const c = makeWalkIn();
        dispatch({
          type: "ADD",
          patient: { name: c.name, age: c.age, sex: c.sex, complaint: c.complaint, department: c.department, level: c.level },
        });
      },
      addFromDesk: (patient) => dispatch({ type: "ADD", patient }),
      reset: () => dispatch({ type: "RESET" }),
    }),
    [state, sorted]
  );

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}