import { motion, useReducedMotion } from "framer-motion";
import { SectionHeader } from "./SectionHeader";
import { SectionReveal } from "./SectionReveal";

const steps = [
  {
    number: "01",
    title: "Connect your student up",
    body: "Or bring the marked work in — upload a PDF or screenshot anytime.",
    image: "/icons/how-scan.png",
    alt: "Connect your student account or bring marked work in",
  },
  {
    number: "02",
    title: "Regrade reads the evidence",
    body: "It maps marks, rubric rows, and teacher notes — and flags what is unclear.",
    image: "/icons/how-match.png",
    alt: "Regrade reads the evidence on the marked work",
  },
  {
    number: "03",
    title: "Choose what to do next",
    body: "Clarify the mark, draft an appeal, review your mistakes, or ask Mr Whale.",
    image: "/icons/how-checklist.png",
    alt: "Choose the next step after review",
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/** Steps highlight one after another once the section scrolls into view. */
const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.22, delayChildren: 0.25 } },
};

const stepVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

/** Neutral badge underneath, accent badge fading in on top — transform/opacity only. */
const badgeVariants = {
  hidden: { opacity: 0, scale: 0.85 },
  show: { opacity: 1, scale: 1.06, transition: { duration: 0.45, ease: EASE } },
};

export function HowSection() {
  const reduced = Boolean(useReducedMotion());

  // With reduced motion, render the settled state and skip the sequence.
  const initial = reduced ? "show" : "hidden";
  const whileInView = "show";

  return (
    <section
      id="how"
      className="scroll-mt-[120px] border-b border-blue/10 bg-blue-soft py-[clamp(64px,8vw,96px)]"
    >
      <div className="section-shell">
        <SectionReveal>
          <SectionHeader
            centered
            eyebrow="How it works"
            title={
              <>
                Three steps.{" "}
                <span className="text-gradient-live">No guesswork.</span>
              </>
            }
          />
        </SectionReveal>

        <motion.ol
          initial={initial}
          whileInView={whileInView}
          viewport={{ once: true, margin: "-100px" }}
          variants={listVariants}
          className="relative mt-12 grid gap-9 md:grid-cols-3 md:gap-6"
        >
          {/* Connecting line — vertical on mobile, grows top -> bottom */}
          <div
            aria-hidden
            className="absolute bottom-8 left-[23px] top-8 w-[2px] rounded-full bg-blue/12 md:hidden"
          >
            <motion.div
              className="h-full w-full origin-top rounded-full bg-blue"
              variants={{
                hidden: { scaleY: 0 },
                show: { scaleY: 1, transition: { duration: 0.9, ease: EASE } },
              }}
            />
          </div>

          {/* Connecting line — horizontal on desktop, grows left -> right */}
          <div
            aria-hidden
            className="absolute left-[16.6%] right-[16.6%] top-[23px] hidden h-[2px] rounded-full bg-blue/12 md:block"
          >
            <motion.div
              className="h-full w-full origin-left rounded-full bg-blue"
              variants={{
                hidden: { scaleX: 0 },
                show: { scaleX: 1, transition: { duration: 0.9, ease: EASE } },
              }}
            />
          </div>

          {steps.map((step) => (
            <motion.li
              key={step.number}
              variants={stepVariants}
              className="relative flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center"
            >
              {/* Neutral base badge */}
              <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border border-blue/20 bg-paper font-ui text-[15px] font-bold text-faint">
                {step.number}
                {/* Accent badge scales + fades in on top */}
                <motion.span
                  variants={badgeVariants}
                  className="absolute inset-0 grid place-items-center rounded-full bg-blue font-ui text-[15px] font-bold text-white shadow-[0_10px_26px_-12px_rgba(30,79,255,0.8)]"
                >
                  {step.number}
                </motion.span>
              </span>

              <div className="min-w-0 flex-1 rounded-[24px] border border-blue/15 bg-paper p-6 text-left md:mt-7 md:p-7 md:text-center">
                <img
                  src={step.image}
                  alt={step.alt}
                  width={112}
                  height={112}
                  className="h-20 w-20 rounded-[22px] object-contain md:mx-auto md:h-24 md:w-24"
                />
                <p className="mt-4 font-ui text-[12px] font-bold uppercase tracking-[0.12em] text-blue">
                  Step {step.number}
                </p>
                <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.03em] text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted md:mx-auto md:max-w-[260px]">
                  {step.body}
                </p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
