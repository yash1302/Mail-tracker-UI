import { useState, useEffect } from "react";

const STEPS = [
  { day: "Day 0", label: "Sent", caption: "Application delivered to recruiter@google.com" },
  { day: "Day 2", label: "Resume link clicked", caption: "The recruiter opened your resume link" },
  { day: "Day 7", label: "No reply recorded", caption: "Added to your follow-up queue" },
  { day: "Day 7", label: "Follow-up sent", caption: "AI-written follow-up, reviewed and sent by you" },
  { day: "Day 9", label: "Reply recorded", caption: "Opened in Gmail with the Mail Tracker add-on" },
];

const STEP_DURATION = 2200;

const ApplicationTimeline = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, STEP_DURATION);
    return () => clearInterval(interval);
  }, []);

  return (
    <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-5">
      {STEPS.map((step, i) => {
        const reached = i <= activeIndex;
        return (
          <li key={step.label} className="flex flex-col gap-2 bg-surface px-4 py-4">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                  i === activeIndex ? "bg-stamp" : reached ? "bg-ink" : "bg-line-strong"
                }`}
              />
              <span className="font-mono text-[11px] text-ink-3">{step.day}</span>
            </div>
            <p
              className={`text-[14px] font-semibold transition-colors duration-300 ${
                reached ? "text-ink" : "text-ink-3"
              }`}
            >
              {step.label}
            </p>
            <p className="text-[12.5px] leading-relaxed text-ink-3">{step.caption}</p>
          </li>
        );
      })}
    </ol>
  );
};

export default ApplicationTimeline;
