import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, FileText, Image as ImageIcon, Loader2, Target } from "lucide-react";
import { RegradeLogo } from "./RegradeLogo";
import { cn } from "../lib/utils";

/* -------------------------------------------------------------------------- */
/*  demoScript — all copy + timings. Edit here without touching animation code. */
/* -------------------------------------------------------------------------- */

const demoScript = {
  /** Full cycle length. Outro fires at 12s, leaving a 2s beat before restart. */
  loopMs: 14000,

  /** Milliseconds into the cycle that each step begins. */
  timeline: {
    user: 500,
    typing: 2000,
    reply: 3500,
    loading: 5500,
    plan: 7500,
    outro: 12000,
  },

  /** Delay between each checklist item ticking off, after the plan card opens. */
  taskStaggerMs: 400,

  window: {
    title: "Regrade Studio",
    chatPanel: "Assistant Chat",
    workspacePanel: "Workspace",
  },

  chat: {
    userMessage: "Appeal my Organic Chemistry midterm grade",
    assistantReply: "On it. Let me review the rubric and build your case.",
    loadingLabel: "Analyzing rubric...",
    plan: {
      title: "Appeal Plan",
      goalLabel: "Goal",
      goalText: "Recover 6 marks on the Q3 mechanism rows.",
      tasksLabel: "Tasks",
      tasks: [
        "Pull the rubric rows for Q3",
        "Match your working to each criterion",
        "Draft a respectful re-check request",
      ],
    },
  },

  workspace: {
    /** Auto-advance interval. Clicking a tab resets this timer. */
    tabIntervalMs: 3000,
    tabs: [
      {
        id: "rubric",
        label: "Rubric",
        kind: "rubric" as const,
        rows: [
          { label: "Mechanism accuracy", score: "6/10" },
          { label: "Reagent selection", score: "4/5" },
          { label: "Notation and arrows", score: "3/3" },
        ],
      },
      {
        id: "evidence",
        label: "Evidence",
        kind: "evidence" as const,
        rows: [
          { label: "Marked midterm — page 3", icon: "file" as const },
          { label: "Rubric extract — row 2", icon: "image" as const },
          { label: "Lecture notes — week 6", icon: "file" as const },
        ],
      },
      {
        id: "draft",
        label: "Draft",
        kind: "draft" as const,
        lines: [
          "Dear Professor,",
          "I would like to request a re-check of question 3 on the midterm.",
          "The rubric awards 4 marks for the arrow-pushing steps, and my working shows all four.",
          "I have attached the marked page and the relevant rubric row.",
        ],
      },
      {
        id: "timeline",
        label: "Timeline",
        kind: "timeline" as const,
        rows: ["Exam graded", "Appeal drafted", "Ready to send"],
      },
    ],
  },
};

/* -------------------------------------------------------------------------- */
/*  Motion — transform + opacity only                                          */
/* -------------------------------------------------------------------------- */

const EASE = [0.16, 1, 0.3, 1] as const;

/** Step numbers the timeline walks through. */
const STEP = {
  EMPTY: 0,
  USER: 1,
  TYPING: 2,
  REPLY: 3,
  LOADING: 4,
  PLAN: 5,
  OUTRO: 6,
} as const;

const bubbleIn = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.45, ease: EASE },
};

const slideIn = {
  initial: { opacity: 0, x: -14 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -8 },
  transition: { duration: 0.45, ease: EASE },
};

const rowIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.35, ease: EASE },
};

/* -------------------------------------------------------------------------- */

export function HeroDemo() {
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);

  const totalTasks = demoScript.chat.plan.tasks.length;

  // Reduced motion: render the final state of the sequence, statically.
  const [step, setStep] = useState<number>(reduced ? STEP.PLAN : STEP.EMPTY);
  const [checked, setChecked] = useState(reduced ? totalTasks : 0);
  const [activeTab, setActiveTab] = useState(0);
  const [tabCycleNonce, setTabCycleNonce] = useState(0);

  /* ---- Chat timeline: runs on mount, repeats every loopMs ---- */
  useEffect(() => {
    if (reduced) {
      setStep(STEP.PLAN);
      setChecked(totalTasks);
      return;
    }

    let timers: number[] = [];
    const t = demoScript.timeline;

    const run = () => {
      timers.forEach(window.clearTimeout);
      timers = [];
      setStep(STEP.EMPTY);
      setChecked(0);

      const at = (ms: number, fn: () => void) =>
        timers.push(window.setTimeout(fn, ms));

      at(t.user, () => setStep(STEP.USER));
      at(t.typing, () => setStep(STEP.TYPING));
      at(t.reply, () => setStep(STEP.REPLY));
      at(t.loading, () => setStep(STEP.LOADING));
      at(t.plan, () => setStep(STEP.PLAN));

      // Checklist ticks off one item at a time after the card opens.
      demoScript.chat.plan.tasks.forEach((_, i) =>
        at(t.plan + demoScript.taskStaggerMs * (i + 1), () => setChecked(i + 1))
      );

      at(t.outro, () => setStep(STEP.OUTRO));
    };

    run();
    const loop = window.setInterval(run, demoScript.loopMs);

    return () => {
      timers.forEach(window.clearTimeout);
      window.clearInterval(loop);
    };
  }, [reduced, totalTasks]);

  /* ---- Workspace tabs: auto-cycle, reset by a click ---- */
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(
      () => setActiveTab((i) => (i + 1) % demoScript.workspace.tabs.length),
      demoScript.workspace.tabIntervalMs
    );
    return () => window.clearInterval(id);
  }, [reduced, tabCycleNonce]);

  function selectTab(index: number) {
    setActiveTab(index);
    setTabCycleNonce((n) => n + 1); // restarts the auto-cycle interval
  }

  const live = step > STEP.EMPTY && step < STEP.OUTRO;
  const tab = demoScript.workspace.tabs[activeTab];

  return (
    <div className="relative mx-auto w-full max-w-[600px]">
      {/* Soft glow behind the frame — accent colour at low opacity */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-blue/[0.14] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-10 -right-6 -z-10 h-48 w-48 rounded-full bg-blue-muted/20 blur-3xl"
      />

      <div className="overflow-hidden rounded-2xl border border-blue/15 bg-paper shadow-[0_28px_70px_-24px_rgba(30,79,255,0.35),0_2px_8px_rgba(9,9,11,0.06)]">
        {/* Window chrome */}
        <div className="flex items-center gap-2.5 border-b border-blue/10 bg-blue-soft px-4 py-2.5">
          <span className="flex items-center gap-1.5" aria-hidden>
            <i className="block h-2.5 w-2.5 rounded-full bg-rose/60" />
            <i className="block h-2.5 w-2.5 rounded-full bg-blue-muted/70" />
            <i className="block h-2.5 w-2.5 rounded-full bg-green/60" />
          </span>
          <span className="ml-1 font-ui text-[11px] font-semibold tracking-[0.04em] text-blue">
            {demoScript.window.title}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ============================ ASSISTANT CHAT ============================ */}
          <div className="flex h-[372px] flex-col border-b border-blue/10 md:h-[420px] md:border-b-0 md:border-r">
            <div className="flex items-center gap-2 border-b border-blue/10 px-3.5 py-2.5">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-blue-wash">
                <RegradeLogo variant="whale" size={15} />
              </span>
              <span className="font-ui text-[11px] font-bold uppercase tracking-[0.09em] text-blue">
                {demoScript.window.chatPanel}
              </span>
            </div>

            <div
              className="flex flex-1 flex-col justify-end gap-2.5 overflow-hidden bg-blue-soft/50 px-3.5 py-3.5"
              style={{
                maskImage: "linear-gradient(180deg, transparent 0, #000 14%)",
                WebkitMaskImage: "linear-gradient(180deg, transparent 0, #000 14%)",
              }}
            >
              {/* Step 6 fades the whole stack out together before the restart */}
              <motion.div
                className="flex flex-col gap-2.5"
                animate={{ opacity: step === STEP.OUTRO ? 0 : 1 }}
                transition={{ duration: reduced ? 0 : 0.55, ease: EASE }}
              >
                {/* Step 1 — user message */}
                <AnimatePresence initial={false}>
                  {(live || reduced) && step >= STEP.USER && (
                    <motion.div key="user" {...bubbleIn} className="flex justify-end">
                      <p className="max-w-[88%] rounded-2xl rounded-br-md bg-blue px-3 py-2 text-[12.5px] leading-snug text-white">
                        {demoScript.chat.userMessage}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Step 2 — typing indicator (replaced by the reply at step 3) */}
                <AnimatePresence initial={false}>
                  {step === STEP.TYPING && (
                    <motion.div
                      key="typing"
                      {...bubbleIn}
                      className="flex"
                      aria-label="Assistant is typing"
                    >
                      <span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-blue/12 bg-paper px-3 py-2.5">
                        {[0, 1, 2].map((i) => (
                          <motion.i
                            key={i}
                            className="block h-1.5 w-1.5 rounded-full bg-blue"
                            animate={{ y: [0, -3, 0], opacity: [0.35, 1, 0.35] }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              repeatType: "loop",
                              ease: "easeInOut",
                              delay: i * 0.15,
                            }}
                          />
                        ))}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Step 3 — assistant reply */}
                <AnimatePresence initial={false}>
                  {(live || reduced) && step >= STEP.REPLY && (
                    <motion.div key="reply" {...slideIn} className="flex">
                      <p className="max-w-[92%] rounded-2xl rounded-bl-md border border-blue/12 bg-paper px-3 py-2 text-[12.5px] leading-snug text-ink">
                        {demoScript.chat.assistantReply}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Step 4 — loading row (replaced by the plan card at step 5) */}
                <AnimatePresence initial={false}>
                  {step === STEP.LOADING && (
                    <motion.div
                      key="loading"
                      {...rowIn}
                      className="flex items-center gap-2 rounded-xl border border-blue/12 bg-paper px-3 py-2"
                    >
                      <motion.span
                        className="grid place-items-center"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Loader2 className="h-3.5 w-3.5 text-blue" strokeWidth={2.5} />
                      </motion.span>
                      <span className="font-ui text-[11.5px] font-semibold text-muted">
                        {demoScript.chat.loadingLabel}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Step 5 — Appeal Plan card, height 0 -> auto */}
                <AnimatePresence initial={false}>
                  {(live || reduced) && step >= STEP.PLAN && (
                    <motion.div
                      key="plan"
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl border border-blue/15 bg-paper px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-blue" strokeWidth={2.25} />
                          <span className="font-ui text-[11px] font-bold uppercase tracking-[0.08em] text-blue">
                            {demoScript.chat.plan.title}
                          </span>
                        </div>

                        <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-snug text-ink">
                          <Target
                            className="mt-[3px] h-3 w-3 shrink-0 text-blue-muted"
                            strokeWidth={2.5}
                          />
                          <span>
                            <span className="font-semibold">
                              {demoScript.chat.plan.goalLabel}:{" "}
                            </span>
                            {demoScript.chat.plan.goalText}
                          </span>
                        </p>

                        <p className="mt-2.5 font-ui text-[10px] font-bold uppercase tracking-[0.08em] text-faint">
                          {demoScript.chat.plan.tasksLabel}
                        </p>

                        <ul className="mt-1.5 flex flex-col gap-1.5">
                          {demoScript.chat.plan.tasks.map((task, i) => {
                            const done = i < checked;
                            return (
                              <li key={task} className="flex items-start gap-2">
                                <span
                                  className={cn(
                                    "mt-[1px] grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[4px] border transition-colors duration-300",
                                    done
                                      ? "border-green bg-green text-white"
                                      : "border-blue/25 bg-blue-soft"
                                  )}
                                >
                                  <motion.span
                                    initial={false}
                                    animate={{ scale: done ? 1 : 0, opacity: done ? 1 : 0 }}
                                    transition={{ duration: reduced ? 0 : 0.3, ease: EASE }}
                                  >
                                    <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                                  </motion.span>
                                </span>
                                <span
                                  className={cn(
                                    "text-[11.5px] leading-snug transition-colors duration-300",
                                    done ? "text-muted line-through" : "text-ink"
                                  )}
                                >
                                  {task}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </div>

          {/* ============================== WORKSPACE ============================== */}
          <div className="flex min-h-[264px] flex-col md:h-[420px]">
            <div className="flex items-center gap-2 border-b border-blue/10 px-3.5 py-2.5">
              <span className="font-ui text-[11px] font-bold uppercase tracking-[0.09em] text-blue">
                {demoScript.window.workspacePanel}
              </span>
            </div>

            {/* Tab bar — clickable, resets the auto-cycle */}
            <div className="flex gap-1 border-b border-blue/10 px-2">
              {demoScript.workspace.tabs.map((item, index) => {
                const isActive = index === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(index)}
                    aria-pressed={isActive}
                    className={cn(
                      "relative cursor-pointer px-2 py-2 font-ui text-[11px] font-semibold transition-colors duration-300",
                      isActive ? "text-blue" : "text-faint hover:text-muted"
                    )}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="tab-underline"
                        className="absolute inset-x-1.5 -bottom-px h-[2px] rounded-full bg-blue"
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 34 }
                        }
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab content — crossfades on change */}
            <div className="relative flex-1 overflow-hidden bg-blue-soft/50 px-3.5 py-3.5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab.id}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {tab.kind === "rubric" && (
                    <ul className="flex flex-col gap-2">
                      {tab.rows.map((row) => (
                        <li
                          key={row.label}
                          className="flex items-center justify-between gap-2 rounded-xl border border-blue/12 bg-paper px-3 py-2.5"
                        >
                          <span className="text-[12px] leading-snug text-ink">{row.label}</span>
                          <span className="shrink-0 rounded-full bg-blue-wash px-2 py-0.5 font-ui text-[10px] font-bold text-blue">
                            {row.score}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {tab.kind === "evidence" && (
                    <ul className="flex flex-col gap-2">
                      {tab.rows.map((row) => (
                        <li
                          key={row.label}
                          className="flex items-center gap-2.5 rounded-xl border border-blue/12 bg-paper px-3 py-2.5"
                        >
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-blue-wash">
                            {row.icon === "image" ? (
                              <ImageIcon className="h-3 w-3 text-blue" strokeWidth={2.25} />
                            ) : (
                              <FileText className="h-3 w-3 text-blue" strokeWidth={2.25} />
                            )}
                          </span>
                          <span className="text-[12px] leading-snug text-ink">{row.label}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {tab.kind === "draft" && (
                    <div className="rounded-xl border border-blue/12 bg-paper px-3 py-2.5">
                      {tab.lines.map((line, i) => (
                        <p
                          key={line}
                          className={cn(
                            "text-[11.5px] leading-relaxed",
                            i === 0 ? "text-ink" : "mt-1.5 text-muted"
                          )}
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  )}

                  {tab.kind === "timeline" && (
                    <ol className="relative flex flex-col gap-3 pl-1">
                      {tab.rows.map((row, i) => (
                        <li key={row} className="relative flex items-start gap-2.5">
                          <span className="relative flex flex-col items-center">
                            <span className="mt-1 grid h-2.5 w-2.5 shrink-0 place-items-center rounded-full bg-blue" />
                            {i < tab.rows.length - 1 && (
                              <span className="absolute top-3.5 h-6 w-px bg-blue/25" />
                            )}
                          </span>
                          <span className="text-[12px] leading-snug text-ink">{row}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
