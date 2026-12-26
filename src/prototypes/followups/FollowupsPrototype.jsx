// Dev-only prototype harness (phone autopilot step A, mobile/followups): three
// phone layouts of Follow-ups behind the picker, inside the real app shell.
// Open /followups/prototype?v=1 (2, 3) at phone width in demo mode.
// Nothing in production imports from this folder.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import EmailDetailModal from "../../components/modals/EmailDetailModal.jsx";
import InboxLayout from "./InboxLayout.jsx";
import SwipeLayout from "./SwipeLayout.jsx";
import TriageLayout from "./TriageLayout.jsx";
import { toViewMail } from "./shared.js";
import "./picker.css";

const VARIANTS = [
  ["Inbox", InboxLayout],
  ["Swipe", SwipeLayout],
  ["Focus", TriageLayout],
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
    // Top, because the tab bar and layout 2's sheet sit at the bottom.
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

const FollowupsPrototype = () => {
  const [params, setParams] = useSearchParams();
  const requested = parseInt(params.get("v"), 10);
  const current = requested >= 1 && requested <= VARIANTS.length ? requested - 1 : 0;
  const [mountKey, setMountKey] = useState(0);
  const [viewMail, setViewMail] = useState(null);
  const [forceCompose, setForceCompose] = useState(false);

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

  const Layout = VARIANTS[current][1];
  return (
    <>
      <Layout
        key={mountKey}
        openThread={(row) => {
          setForceCompose(false);
          setViewMail(toViewMail(row));
        }}
        openFollowup={(row) => {
          setForceCompose(true);
          setViewMail(toViewMail(row));
        }}
      />
      {viewMail && (
        <EmailDetailModal
          viewMail={viewMail}
          setViewMail={(val) => {
            setViewMail(val);
            if (!val) setForceCompose(false);
          }}
          handleGetSentEmails={() => {}}
          forceCompose={forceCompose}
          onFollowupSent={() => {}}
        />
      )}
      <Picker current={current} onSelect={select} onReplay={replay} />
    </>
  );
};

export default FollowupsPrototype;
