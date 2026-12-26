// Dev-only prototype harness: three phone app-shell layouts behind the picker.
// Open /prototypes/app-shell?v=1 (2, 3) at phone width in demo mode.
// Nothing in production imports from this folder.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useOutlet, useSearchParams } from "react-router-dom";
import TabsShell from "./TabsShell.jsx";
import DrawerShell from "./DrawerShell.jsx";
import HubShell from "./HubShell.jsx";
import "./picker.css";

const VARIANTS = [
  ["Tab bar", TabsShell],
  ["Drawer + Compose", DrawerShell],
  ["Home list", HubShell],
];

const Picker = ({ current, onSelect, onReplay }) => {
  const navRef = useRef(null);
  const highlightRef = useRef(null);
  const itemRefs = useRef([]);

  const moveHighlight = () => {
    const el = itemRefs.current[current];
    if (!el || !highlightRef.current) return;
    highlightRef.current.style.width = `${el.offsetWidth}px`;
    highlightRef.current.style.transform = `translateX(${el.offsetLeft}px)`;
  };
  useLayoutEffect(moveHighlight);
  useEffect(() => {
    window.addEventListener("resize", moveHighlight);
    return () => window.removeEventListener("resize", moveHighlight);
  });
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => navRef.current?.setAttribute("data-ready", "")),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    // Top, because two of the layouts put their controls at the bottom.
    <nav ref={navRef} className="proto-picker" data-position="top" aria-label="Prototype variants">
      <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
      {VARIANTS.map(([name], i) => (
        <button
          key={name}
          ref={(el) => (itemRefs.current[i] = el)}
          className="proto-picker-item"
          data-active={i === current ? "" : undefined}
          aria-current={i === current ? "true" : undefined}
          onClick={() => onSelect(i)}
        >
          {name}
        </button>
      ))}
      <span className="proto-picker-divider" aria-hidden="true" />
      <button className="proto-picker-item proto-picker-replay" aria-label="Replay animation (R)" onClick={onReplay}>
        ↻
      </button>
    </nav>
  );
};

const AppShellPrototype = () => {
  const outlet = useOutlet();
  const [params, setParams] = useSearchParams();
  const requested = parseInt(params.get("v"), 10);
  const current = requested >= 1 && requested <= VARIANTS.length ? requested - 1 : 0;
  const [mountKey, setMountKey] = useState(0);

  const select = (i) => {
    if (i < 0 || i >= VARIANTS.length) return;
    const next = new URLSearchParams(params);
    next.set("v", i + 1);
    setParams(next, { replace: true });
    setMountKey((k) => k + 1);
  };
  const replay = () => setMountKey((k) => k + 1);

  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= VARIANTS.length) select(num - 1);
      else if (e.key === "ArrowRight") select((current + 1) % VARIANTS.length);
      else if (e.key === "ArrowLeft") select((current - 1 + VARIANTS.length) % VARIANTS.length);
      else if (e.key === "r" || e.key === "R") replay();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const Shell = VARIANTS[current][1];
  return (
    <>
      <Shell key={mountKey}>{outlet}</Shell>
      <Picker current={current} onSelect={select} onReplay={replay} />
    </>
  );
};

export default AppShellPrototype;
