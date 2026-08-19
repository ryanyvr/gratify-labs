"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

/* ------------------------------------------------------------------ */
/*  Tour step definitions                                              */
/* ------------------------------------------------------------------ */

interface TourStep {
  /** CSS selector for the target element (null = centered modal) */
  target: string | null;
  title: string;
  body: string;
  /** Preferred tooltip position */
  position: "top" | "bottom" | "center";
  /** Optional route to navigate to before highlighting */
  navigateTo?: string;
}

const STEPS: TourStep[] = [
  {
    target: "[data-tour-id='bu-cards']",
    title: "Partner cards",
    body: 'Each card shows volume, effective rate, target BPS, and the average margin BPS. The progress bar turns <strong>green</strong> at or above target, <strong>amber</strong> when below.',
    position: "bottom",
  },
  {
    target: "[data-tour-id='portfolio-kpis']",
    title: "Portfolio KPIs",
    body: 'Total volume, transactions, average ticket, effective rate, <strong>missed revenue</strong> against target, and how many merchants are below.',
    position: "bottom",
  },
  {
    target: "[data-tour-id='portfolio-table']",
    title: "Merchant table",
    body: "Every merchant with margin BPS, target, gap, and status. Click any column to sort, search to filter, click a row for full detail.",
    position: "top",
  },
  {
    target: null,
    title: "Merchant deep dive",
    body: "Let me show you a merchant detail view — waterfall chart, trend analysis, scenario builder, and email generator all in one place.",
    position: "center",
  },
  {
    target: "[data-tour-id='detail-hero']",
    title: "Merchant overview",
    body: 'LTM volume, transactions, effective rate, net revenue, <strong>margin BPS</strong>, and gap to target.',
    position: "bottom",
  },
  {
    target: "[data-tour-id='wf-chart']",
    title: "Revenue waterfall",
    body: "How all-in revenue breaks down through interchange and network costs to net revenue and EBITDA. Connector lines show the running total.",
    position: "top",
  },
  {
    target: "[data-tour-id='sc-table']",
    title: "Scenario builder",
    body: "Model up to three rate-change scenarios side by side. Adjust the margin %, per-txn fee, and add products. See impact on revenue, margin BPS, and approval routing in real time.",
    position: "top",
  },
  {
    target: "[data-tour-id='email-body']",
    title: "Email generator",
    body: "Generate a personalised rate-change email from your scenario. Select which one to reference and copy to clipboard with one click.",
    position: "top",
  },
];

/* ------------------------------------------------------------------ */
/*  Tour context – shared via a simple event bus                       */
/* ------------------------------------------------------------------ */

const TOUR_START_EVENT = "gp-tour-start";

export function startGuidedTour() {
  window.dispatchEvent(new CustomEvent(TOUR_START_EVENT));
}

/* ------------------------------------------------------------------ */
/*  Tour button (placed in app-bar)                                    */
/* ------------------------------------------------------------------ */

export function TourButton() {
  return (
    <button
      type="button"
      onClick={() => startGuidedTour()}
      className="inline-flex items-center gap-1.5 rounded-md border border-gp-primary-25 bg-transparent px-3 text-[12px] font-semibold tracking-[0.02em] text-gp-primary-300 transition-colors hover:bg-gp-primary-0"
      style={{ height: 32 }}
    >
      <i className="mdi mdi-compass-outline text-[14px]" />
      <span className="hidden sm:inline">Take a tour</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Tour overlay component                                             */
/* ------------------------------------------------------------------ */

export function GuidedTourOverlay() {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  /* Listen for start event */
  useEffect(() => {
    const handler = () => {
      setStep(0);
      setActive(true);
    };
    window.addEventListener(TOUR_START_EVENT, handler);
    return () => window.removeEventListener(TOUR_START_EVENT, handler);
  }, []);

  /* Keyboard escape */
  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active]);

  /* Position spotlight + tooltip when step changes */
  const positionElements = useCallback(() => {
    const currentStep = STEPS[step];
    if (!currentStep || !active) return;

    if (!currentStep.target) {
      setSpotlightRect(null);
      return;
    }

    const el = document.querySelector(currentStep.target);
    if (!el) {
      setSpotlightRect(null);
      return;
    }

    /* Scroll into view */
    const scrollArea = document.querySelector(".gp-scroll");
    if (scrollArea) {
      const elTop = (el as HTMLElement).offsetTop || 0;
      scrollArea.scrollTo({
        top: Math.max(0, elTop - scrollArea.clientHeight / 3),
        behavior: "smooth",
      });
    }

    setTimeout(() => {
      const rect = el.getBoundingClientRect();
      setSpotlightRect(rect);
    }, 320);
  }, [step, active]);

  useEffect(() => {
    if (!active) return;
    const currentStep = STEPS[step];
    if (!currentStep) {
      const timeout = window.setTimeout(() => setActive(false), 0);
      return () => window.clearTimeout(timeout);
    }

    /* Step 3 (index 3) navigates to first merchant detail */
    if (step === 3) {
      /* We don't navigate yet – step 3 is a centered "transition" tooltip.
         When user clicks Next at step 3, we navigate. */
    }

    const timeout = window.setTimeout(positionElements, 0);
    return () => window.clearTimeout(timeout);
  }, [step, active, positionElements]);

  /* Position tooltip relative to spotlight */
  useEffect(() => {
    if (!active) return;
    const tooltip = tooltipRef.current;
    const arrow = arrowRef.current;
    if (!tooltip) return;

    const currentStep = STEPS[step];
    if (!currentStep) return;

    if (!currentStep.target || !spotlightRect) {
      /* Center tooltip */
      tooltip.style.left = "50%";
      tooltip.style.top = "50%";
      tooltip.style.transform = "translate(-50%, -50%)";
      if (arrow) arrow.style.display = "none";
      return;
    }

    tooltip.style.transform = "";
    if (arrow) arrow.style.display = "block";

    const tw = Math.min(360, window.innerWidth - 32);
    const vh = window.innerHeight;
    const tooltipH = tooltip.offsetHeight || 200;
    const gap = 16;
    const pad = 12;

    let finalPos = currentStep.position;
    if (finalPos === "top" && spotlightRect.top - gap - tooltipH < 8)
      finalPos = "bottom";
    if (finalPos === "bottom" && spotlightRect.bottom + pad * 2 + gap + tooltipH > vh - 8)
      finalPos = "top";

    const leftCenter = Math.max(
      16,
      Math.min(
        spotlightRect.left + spotlightRect.width / 2 - tw / 2,
        window.innerWidth - tw - 16,
      ),
    );

    if (finalPos === "bottom") {
      tooltip.style.left = leftCenter + "px";
      let top = spotlightRect.bottom + pad + gap;
      if (top + tooltipH > vh - 8) top = vh - tooltipH - 8;
      tooltip.style.top = Math.max(8, top) + "px";
      if (arrow) {
        arrow.style.left = "50%";
        arrow.style.top = "-7px";
        arrow.style.bottom = "";
        arrow.style.marginLeft = "-7px";
        arrow.style.transform = "rotate(45deg)";
      }
    } else {
      tooltip.style.left = leftCenter + "px";
      let top = spotlightRect.top - pad - gap - tooltipH;
      if (top < 8) top = 8;
      tooltip.style.top = top + "px";
      if (arrow) {
        arrow.style.left = "50%";
        arrow.style.bottom = "-7px";
        arrow.style.top = "";
        arrow.style.marginLeft = "-7px";
        arrow.style.transform = "rotate(225deg)";
      }
    }
  }, [spotlightRect, step, active]);

  const handleNext = useCallback(() => {
    const nextStep = step + 1;
    if (nextStep >= STEPS.length) {
      setActive(false);
      return;
    }
    /* Step 3→4: navigate to first merchant detail */
    if (step === 3) {
      /* Find first merchant link on the page */
      const firstRow = document.querySelector(
        "[data-tour-id='portfolio-table'] a[href*='/merchants/']",
      ) as HTMLAnchorElement | null;
      if (firstRow) {
        router.push(firstRow.href);
      }
      /* Give the page time to load */
      setStep(nextStep);
      setTimeout(() => positionElements(), 800);
      return;
    }
    setStep(nextStep);
  }, [step, router, positionElements]);

  const handlePrev = useCallback(() => {
    if (step > 0) setStep(step - 1);
  }, [step]);

  const handleEnd = useCallback(() => setActive(false), []);

  if (!active) return null;

  const currentStep = STEPS[step];
  if (!currentStep) return null;

  const pad = 12;
  const maxH = spotlightRect
    ? Math.min(spotlightRect.height + pad * 2, window.innerHeight * 0.6)
    : 0;

  return createPortal(
    <div className="tour-overlay active">
      {/* Backdrop – click to advance */}
      <div className="tour-backdrop" onClick={handleNext} />

      {/* Spotlight cutout */}
      {spotlightRect && (
        <div
          className="tour-spotlight"
          style={{
            display: "block",
            left: spotlightRect.left - pad,
            top: spotlightRect.top - pad,
            width: spotlightRect.width + pad * 2,
            height: maxH,
          }}
        />
      )}

      {/* Tooltip */}
      <div className="tour-tooltip" ref={tooltipRef} style={{ display: "block" }}>
        <div className="tour-tooltip-header">
          <span className="tour-tooltip-step">
            {step + 1} of {STEPS.length}
          </span>
          <span className="tour-tooltip-title">{currentStep.title}</span>
        </div>
        <div
          className="tour-tooltip-body"
          dangerouslySetInnerHTML={{ __html: currentStep.body }}
        />
        <div className="tour-tooltip-footer">
          <div className="tour-dots">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`tour-dot ${i === step ? "active" : i < step ? "done" : ""}`}
              />
            ))}
          </div>
          {step > 0 && (
            <button
              type="button"
              className="rounded-md px-3 py-1.5 text-[13px] font-medium text-gp-fg-2 hover:bg-gp-greyscale-25"
              onClick={handlePrev}
            >
              Back
            </button>
          )}
          <button
            type="button"
            className="rounded-md bg-gp-primary px-4 py-1.5 text-[13px] font-semibold text-white shadow-sm hover:bg-gp-primary-400"
            onClick={handleNext}
          >
            {step === STEPS.length - 1 ? "Finish" : "Next"}
          </button>
          <button
            type="button"
            className="rounded-md px-3 py-1.5 text-[13px] font-medium text-gp-fg-2 hover:bg-gp-greyscale-25"
            onClick={handleEnd}
          >
            Skip
          </button>
        </div>
        <div className="tour-arrow" ref={arrowRef} />
      </div>
    </div>,
    document.body,
  );
}
