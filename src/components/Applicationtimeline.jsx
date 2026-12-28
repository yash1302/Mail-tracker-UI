import { useLayoutEffect, useRef, useState } from "react";
import { Postmark } from "./common/Logo.jsx";

const STEPS = [
  { day: 0, label: "Sent", caption: "Application delivered to recruiter@google.com" },
  { day: 2, label: "Resume link clicked", caption: "The recruiter opened your resume link" },
  { day: 7, label: "No reply recorded", caption: "Added to your follow-up queue" },
  { day: 7, label: "Follow-up sent", caption: "AI-written follow-up, reviewed and sent by you" },
  { day: 9, label: "Reply recorded", caption: "Opened in Gmail with the Mail Tracker add-on" },
];

// The end of the line stays this far down the screen while the page scrolls. Phones
// use the same place in CSS: top-[calc(62svh-8px)] on the sticky dot below.
const HEAD_AT = 0.62;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// An S-curve between each pair of dots. It only ever goes down, so a height on the
// screen is one point on the line.
const curve = (dots) =>
  dots
    .map(({ x, y }, i) => {
      if (!i) return `M${x},${y}`;
      const from = dots[i - 1];
      const middle = (from.y + y) / 2;
      return `C${from.x},${middle} ${x},${middle} ${x},${y}`;
    })
    .join("");

/** Where the line is, left to right, at height y. */
const xAt = (dots, y) => {
  const i = clamp(
    dots.findIndex((dot) => dot.y >= y),
    1,
    dots.length - 1
  );
  const from = dots[i - 1];
  const to = dots[i];
  const target = (y - from.y) / (to.y - from.y);
  let low = 0;
  let high = 1;
  for (let n = 0; n < 14; n++) {
    const t = (low + high) / 2;
    if (1.5 * t - 1.5 * t * t + t ** 3 < target) low = t;
    else high = t;
  }
  return from.x + (to.x - from.x) * (3 * low ** 2 - 2 * low ** 3);
};

/** The postmark lands in its own time, not with the scroll. Centred on its ring. */
const Stamp = ({ down, size, className }) => (
  <Postmark
    size={size}
    className={`absolute max-w-none text-stamp transition-[rotate,scale,opacity] ease-out-strong motion-reduce:transition-none ${
      down
        ? "-rotate-12 scale-100 opacity-100 duration-300"
        : "-rotate-4 scale-150 opacity-0 duration-150"
    } ${className}`}
  />
);

// The dot at the end of the line. It shows only while the line is being drawn.
const HEAD_DOT =
  "block size-4 rounded-full bg-stamp ring-4 ring-paper transition-[scale,opacity] duration-200 ease-out-strong";

/** The five steps of one application, joined by a line that draws as the page scrolls. */
const ApplicationTimeline = () => {
  // Reduced motion: the finished line from the start, with the steps closer together.
  const [still] = useState(prefersReducedMotion);
  const [reached, setReached] = useState(still ? STEPS.length : 0);
  const [path, setPath] = useState("");
  const boxRef = useRef(null);
  const dotRefs = useRef([]);
  const windowRef = useRef(null);
  const lineRef = useRef(null);
  const headRef = useRef(null);
  const railRef = useRef(null);
  const dotRailRef = useRef(null);
  const stickyDotRef = useRef(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    let dots = [];
    let height = 0;
    let frame = 0;
    let screenWidth = window.innerWidth;
    let screenHeight = window.innerHeight;

    // Styles are written straight to the elements, so React doesn't render per frame.
    const draw = () => {
      frame = 0;
      // Below md the line is CSS (see the rails), and this only finds the steps it has
      // passed, from the same place the sticky dot stops at.
      const wide = window.matchMedia("(min-width: 768px)").matches;
      const headAt = wide
        ? screenHeight * HEAD_AT
        : parseFloat(getComputedStyle(stickyDotRef.current).top) + 8;
      const at = headAt - box.getBoundingClientRect().top;
      setReached(dots.filter((dot) => at >= dot.y - 1).length);
      if (!wide) return;
      const y = clamp(at, dots[0].y, dots.at(-1).y);
      // The line is shown through a window that slides down while the line inside it
      // stays put. Only transforms change, so the browser never repaints the line.
      windowRef.current.style.transform = `translateY(${y - height}px)`;
      lineRef.current.style.transform = `translateY(${height - y}px)`;
      headRef.current.style.transform = `translate(${xAt(dots, y)}px, ${y}px)`;
    };

    // The dots sit wherever the layout put them: a zigzag from md up, one column below.
    const measure = () => {
      const base = box.getBoundingClientRect();
      height = base.height;
      dots = dotRefs.current.map((dot) => {
        const rect = dot.getBoundingClientRect();
        return {
          x: rect.left - base.left + rect.width / 2,
          y: rect.top - base.top + rect.height / 2,
        };
      });
      setPath(curve(dots));
      if (still) return;
      for (const rail of [railRef.current, dotRailRef.current]) {
        rail.style.top = `${dots[0].y - 8}px`;
        rail.style.height = `${dots.at(-1).y - dots[0].y + 16}px`;
      }
      draw();
    };

    const requestDraw = () => {
      frame ||= requestAnimationFrame(draw);
    };

    // A phone's address bar changes the height as it hides, mid-scroll. Following it
    // would make the end of the line jump, so on touch only a new width counts.
    const onResize = () => {
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (touch && window.innerWidth === screenWidth) return;
      screenWidth = window.innerWidth;
      screenHeight = window.innerHeight;
      requestDraw();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    if (!still) {
      window.addEventListener("scroll", requestDraw, { passive: true });
      window.addEventListener("resize", onResize);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", requestDraw);
      window.removeEventListener("resize", onResize);
    };
  }, [still]);

  const drawing = reached > 0 && reached < STEPS.length;

  return (
    <div ref={boxRef} className="relative">
      <svg aria-hidden="true" fill="none" className="absolute inset-0 size-full">
        <path
          d={path}
          className="stroke-line-strong"
          strokeWidth="2"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
      </svg>
      <div
        ref={windowRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden will-change-transform ${
          still ? "" : "max-md:hidden"
        }`}
      >
        <svg ref={lineRef} fill="none" className="size-full will-change-transform">
          <path d={path} className="stroke-stamp" strokeWidth="3" />
        </svg>
      </div>
      {!still && (
        <>
          <span
            ref={headRef}
            aria-hidden="true"
            className="absolute left-0 top-0 z-10 will-change-transform max-md:hidden"
          >
            <span className={`-ml-2 -mt-2 ${HEAD_DOT} ${drawing ? "" : "scale-95 opacity-0"}`} />
          </span>
          {/* Phones: the line is straight, so sticky holds its end in place and the rail
              cuts off the rest. Moved by a script instead, the dot trails behind a flick.
              Two rails from the first dot to the last: the line goes under the rings of
              the steps, the dot over them. overflow-clip, since hidden would stop sticky. */}
          <span
            ref={railRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-2 w-6 overflow-clip md:hidden"
          >
            <span className="sticky top-[calc(62svh-8px)] block h-4">
              <span className="absolute bottom-2 left-[10.5px] h-[600svh] w-[3px] bg-stamp" />
            </span>
          </span>
          <span
            ref={dotRailRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-2 z-10 w-6 md:hidden"
          >
            <span ref={stickyDotRef} className="sticky top-[calc(62svh-8px)] block h-4">
              <span className={`mx-auto ${HEAD_DOT} ${drawing ? "" : "scale-95 opacity-0"}`} />
            </span>
          </span>
        </>
      )}

      <ol className="relative">
        {STEPS.map((step, i) => {
          const on = i < reached;
          const isLast = i === STEPS.length - 1;
          // From md up, every second step swaps sides.
          const flip = i % 2 === 1;
          return (
            <li
              key={step.label}
              className={`grid grid-cols-[40px_1fr] items-center gap-x-3 md:grid-cols-[1fr_140px_1fr] md:gap-x-7 lg:grid-cols-[1fr_200px_1fr] lg:gap-x-10 ${
                still
                  ? "min-h-44 md:min-h-56"
                  : "min-h-[44svh] last:min-h-0 md:min-h-[54svh] md:last:min-h-[40svh]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`relative row-span-2 size-4 justify-self-center md:order-2 md:row-span-1 ${
                  flip ? "md:justify-self-end" : "md:justify-self-start"
                }`}
              >
                <span
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  className={`block size-4 rounded-full border-[3px] bg-paper transition-colors duration-200 ease-[ease] ${
                    on ? "border-stamp" : "border-line-strong"
                  }`}
                />
                {isLast && (
                  <span className="absolute left-1/2 top-1/2 size-0">
                    {/* Hides the end of the line, fading in and out with the postmark. */}
                    <span
                      className={`absolute -left-[22px] -top-[22px] size-11 rounded-full bg-paper transition-opacity ease-out-strong md:-left-10 md:-top-10 md:size-20 ${
                        on ? "duration-300" : "opacity-0 duration-150"
                      }`}
                    />
                    <Stamp
                      down={on}
                      size={40}
                      className="-left-[15px] -top-5 origin-[15px_20px] md:hidden"
                    />
                    <Stamp
                      down={on}
                      size={80}
                      className="-left-[30px] -top-10 origin-[30px_40px] max-md:hidden"
                    />
                  </span>
                )}
              </span>
              <p
                className={`self-end whitespace-nowrap text-[clamp(56px,11vw,136px)] font-semibold leading-[0.9] tracking-[-0.8px] transition-colors duration-200 ease-[ease] motion-reduce:transition-none md:self-center ${
                  on ? "text-ink" : "text-ink-3"
                } ${flip ? "md:order-3" : "md:order-1 md:text-right"}`}
              >
                Day {step.day}
              </p>
              <div
                className={`self-start pt-3 md:self-center md:pt-0 ${
                  flip ? "md:order-1 md:text-right" : "md:order-3"
                }`}
              >
                <p
                  className={`text-[24px] font-semibold leading-tight tracking-[-0.02em] transition-colors duration-200 ease-[ease] motion-reduce:transition-none md:text-[32px] ${
                    on ? "text-ink" : "text-ink-3"
                  }`}
                >
                  {step.label}
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-3 md:text-[16px]">
                  {step.caption}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ApplicationTimeline;
