import React, { useContext, useState, useEffect, useRef } from "react";
import { FcGoogle } from "react-icons/fc";
import {
  FiSend,
  FiClock,
  FiInbox,
  FiBarChart2,
  FiEdit3,
  FiLayers,
  FiArrowRight,
  FiActivity,
  FiRefreshCw,
  FiChevronDown,
  FiZap,
  FiMousePointer,
  FiGithub,
  FiLinkedin,
  FiX,
  FiCheck,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { userContext } from "../context/userContext.js";
import ApplicationTimeline from "../components/Applicationtimeline.jsx";
import ExitIntentNudge from "../components/Exitintentnudge.jsx";

/* Scroll-reveal wrapper: fades+slides up once when it enters viewport */
const Reveal = ({ children, delay = 0, style = {} }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(22px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const { enterDemoMode } = useContext(userContext);

  const [openFeature, setOpenFeature] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const [stats, setStats] = useState({ sent: 0, replies: 0, followups: 0 });
  const teaserRef = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const target = { sent: 247, replies: 38, followups: 12 };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true;
            const duration = 1400;
            const start = performance.now();
            const tick = (now) => {
              const progress = Math.min((now - start) / duration, 1);
              const ease = 1 - Math.pow(1 - progress, 3);
              setStats({
                sent: Math.round(target.sent * ease),
                replies: Math.round(target.replies * ease),
                followups: Math.round(target.followups * ease),
              });
              if (progress < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }
        });
      },
      { threshold: 0.4 }
    );
    if (teaserRef.current) observer.observe(teaserRef.current);
    return () => observer.disconnect();
  }, []);

  const features = [
    {
      icon: <FiSend size={19} />,
      title: "Bulk Job Applications",
      short: "Apply to many companies at once with a personalized email to each recruiter.",
      detail:
        "Add a list of recruiter or HR emails and MailTracker sends each one an individual, personalized application — nobody sees the other companies you applied to. Apply to 30 roles in the time it used to take for 3.",
    },
    {
      icon: <FiEdit3 size={19} />,
      title: "Application Drafts You Can Reuse",
      short: "Save your best cover-letter email as a draft and reuse it for future applications.",
      detail:
        "Write your pitch once and save it as a draft. Next time, just pick the draft, attach the recruiter list for that batch, and send — no retyping the same cover letter for every company.",
    },
    {
      icon: <FiMousePointer size={19} />,
      title: "Resume/Portfolio Click Tracking",
      short: "Know exactly when a recruiter clicks your resume, portfolio, or LinkedIn link.",
      detail:
        "Drop your resume, portfolio, or LinkedIn link into your application email — MailTracker logs every click. Instantly see which recruiters actually opened your profile, so you know who's genuinely interested.",
    },
    {
      icon: <FiClock size={19} />,
      title: "Automatic Follow-up Queue",
      short: "Applications with no reply recorded after 7 days are added to a follow-up queue.",
      detail:
        "If no reply has been recorded for an application after 7 days, MailTracker adds it to your follow-up queue. Before a follow-up goes out, you're asked whether they already replied.",
    },
    {
      icon: <FiZap size={19} />,
      title: "AI-Written Follow-ups",
      short: "AI reads your original application and writes a context-aware follow-up.",
      detail:
        "MailTracker's AI looks at the application you sent and any replies you've recorded, then drafts a follow-up that refers to your original pitch and the role. You review it and send.",
    },
    {
      icon: <FiInbox size={19} />,
      title: "Gmail Add-on for Replies",
      short: "Record recruiter replies straight from Gmail with the MailTracker add-on.",
      detail:
        "Open a recruiter's reply in Gmail with the MailTracker panel open and it's recorded against that application. You can also mark any application as replied yourself. MailTracker never reads the rest of your inbox.",
    },
    {
      icon: <FiBarChart2 size={19} />,
      title: "Job Search Analytics",
      short: "Track applications sent, recruiter replies, followups sent, and your reply rate.",
      detail:
        "A single dashboard shows applications sent, replies recorded, followups sent, and your reply rate, so you can see which pitch is landing interviews.",
    },
    {
      icon: <FiRefreshCw size={19} />,
      title: "1-Click Followups",
      short: "Send every pending follow-up in your queue with one click.",
      detail:
        "Once your follow-up queue is ready, one click sends every pending follow-up to recruiters at once — turning a 20-minute chore into a 2-second action.",
    },
  ];

  const faqs = [
    {
      q: "How does follow-up detection work for applications?",
      a: "MailTracker doesn't read your inbox. A reply counts once you open it in Gmail with the MailTracker add-on, or mark the application as replied. If no reply is recorded within 7 days, the application is added to your follow-up queue.",
    },
    {
      q: "Do recruiters see other companies I applied to?",
      a: "No. When you send to multiple recruiters, MailTracker sends each one an individual email. Nobody sees who else received it — no CC, no BCC, no exposed lists.",
    },
    {
      q: "How does resume/link click tracking work, and is it private?",
      a: "The resume, portfolio, or LinkedIn link you include is wrapped with a tracking redirect. When a recruiter clicks, we log it against that application — we only track link clicks, not full email content or browsing behavior.",
    },
    {
      q: "What does the AI use to write follow-ups?",
      a: "It uses your original application email and any replies you've recorded with that recruiter, so the follow-up picks up where your pitch left off.",
    },
    {
      q: "Is there a free tier or usage limit?",
      a: "You can start with the free tier to send applications, record replies, and try followups. Higher sending volume and advanced AI usage are part of paid plans.",
    },
    {
      q: "Does this work with providers other than Gmail?",
      a: "Right now MailTracker connects through Google Sign-In and works with Gmail accounts. Support for other providers is on the roadmap.",
    },
  ];

  const handleGoogleAuth = () => {
    console.log(import.meta.env.VITE_BACKEND_URL,"backend URL")
    window.location.href = `${
      import.meta.env.VITE_BACKEND_URL
    }api/auth/googleSignin`;
  };
  
  const handleDemo = () => {
    enterDemoMode();
    navigate("/dashboard");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        overflowX: "hidden",
        color: "#e2e8f0",
      }}
    >
      {/* Navbar */}
      <nav className={`sticky top-0 z-40 flex items-center justify-between border-b border-white/[0.06] px-[60px] py-[18px] transition-all duration-[250ms] ${scrolled ? "bg-slate-900/75 shadow-[0_4px_24px_rgba(0,0,0,0.25)] backdrop-blur-[10px]" : ""}`}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg,#6366f1,#818cf8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 14px rgba(99,102,241,0.4)",
            }}
          >
            <FiLayers size={17} color="#fff" />
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.02em" }}>
            Mail Tracker
          </span>
        </div>
        <button onClick={handleGoogleAuth} className="inline-flex items-center justify-center gap-[6px] rounded-[10px] border border-[#dadce0] bg-white px-4 py-2 text-[13px] font-semibold text-[#3c4043] shadow-[0_2px_4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:-translate-y-px hover:bg-[#f8f9fa] hover:shadow-[0_4px_8px_rgba(0,0,0,0.12)]">
          <FcGoogle size={16} />
          Sign in
        </button>
      </nav>

      {/* Hero with blob + dot grid */}
      <div style={{ position: "relative" }}>
        <div
          aria-hidden
          style={{
            position: "absolute", top: "-80px", left: "50%", transform: "translateX(-50%)",
            width: 520, height: 520, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.28) 0%, rgba(99,102,241,0) 70%)",
            filter: "blur(10px)",
            animation: "blobDrift 10s ease-in-out infinite",
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute", inset: 0, opacity: 0.5,
            backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage: "radial-gradient(ellipse 60% 60% at 50% 20%, black 30%, transparent 75%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            maxWidth: 900, margin: "0 auto", padding: "100px 40px 20px",
            textAlign: "center", animation: "fadeSlideUp 0.7s ease both",
          }}
        >
          <div
            style={{
              display: "inline-flex", alignItems: "center", gap: 7,
              background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)",
              borderRadius: 99, padding: "5px 14px", marginBottom: 28,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#818cf8", display: "inline-block" }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: "#a5b4fc", letterSpacing: "0.03em" }}>
              Built for job seekers reaching out to recruiters & hiring managers
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(36px,5vw,62px)", fontWeight: 800, color: "#f8fafc",
              lineHeight: 1.15, letterSpacing: "-0.03em", margin: "0 0 22px",
            }}
          >
            Turn job applications into
            <br />
            <span
              style={{
                background: "linear-gradient(135deg,#818cf8,#c4b5fd)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              }}
            >
              interview calls
            </span>
          </h1>

          <p
            style={{
              fontSize: 17, color: "#94a3b8", fontWeight: 400, lineHeight: 1.75,
              maxWidth: 540, margin: "0 auto 36px",
            }}
          >
            Send applications at scale, see when a recruiter clicks your
            resume link, and get a follow-up queue for every application
            with no reply recorded after 7 days.
          </p>

          <div style={{ display: "flex", gap: 4, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
            <button onClick={handleGoogleAuth} className="inline-flex items-center justify-center gap-[10px] rounded-[11px] border border-[#dadce0] bg-white px-[26px] py-[13px] text-[14.5px] font-semibold text-[#3c4043] shadow-[0_2px_4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:-translate-y-px hover:bg-[#f8f9fa] hover:shadow-[0_4px_10px_rgba(0,0,0,0.14)]">
              <FcGoogle size={19} />
              Continue with Google
            </button>
            <button onClick={handleDemo} className="inline-flex items-center gap-[6px] bg-transparent px-[6px] py-[13px] text-[14px] font-semibold text-slate-400 transition-colors duration-200 hover:text-indigo-200 [&>svg]:transition-transform [&>svg]:duration-200 hover:[&>svg]:translate-x-[3px]" type="button">
              Explore the demo <FiArrowRight size={14} />
            </button>
          </div>
          <p style={{ fontSize: 11.5, color: "#475569", fontWeight: 500, marginTop: 12 }}>
            Free forever · No credit card needed
          </p>
        </div>
      </div>

      {/* Passive social-proof stat strip — no CTA, no click */}
      <Reveal delay={100}>
        <div
          ref={teaserRef}
          style={{
            maxWidth: 700, margin: "60px auto 30px", padding: "22px 30px",
            borderRadius: 16, background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", gap: 44, flexWrap: "wrap" }}>
            {[
              { label: "Applications Sent", value: stats.sent },
              { label: "Recruiter Replies", value: stats.replies },
              { label: "Followups Queued", value: stats.followups },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: "#a5b4fc", letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 11.5, color: "#64748b", fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={150}>
        <p style={{ textAlign: "center", fontSize: 13, color: "#475569", fontStyle: "italic", margin: "0 auto 90px", maxWidth: 460 }}>
          "Built this after losing track of 40+ applications in a spreadsheet — now every follow-up happens on its own." — Yashvardhan, creator
        </p>
      </Reveal>

      {/* Animated application-lifecycle timeline — visual storytelling before features */}
      <Reveal delay={200}>
        <div style={{ padding: "0 40px 90px" }}>
          <ApplicationTimeline />
        </div>
      </Reveal>

      {/* FEATURES section — tinted bg */}
      <div style={{ background: "rgba(255,255,255,0.015)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "90px 40px" }}>
          <Reveal>
            <h2 style={{ textAlign: "center", fontSize: 32, fontWeight: 800, color: "#f1f5f9", marginBottom: 10, letterSpacing: "-0.025em" }}>
              Everything in one place
            </h2>
            <p style={{ textAlign: "center", fontSize: 14.5, color: "#64748b", fontWeight: 400, marginBottom: 40 }}>
              No more juggling Gmail tabs, spreadsheets, and job-tracker sheets.
            </p>
          </Reveal>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {features.map((f, i) => {
              const isOpen = openFeature === i;
              return (
                <Reveal key={i} delay={i * 40}>
                  <div className={`overflow-hidden rounded-[14px] border transition-colors duration-200 ${isOpen ? "border-indigo-400/35 bg-white/[0.05]" : "border-white/[0.08] bg-white/[0.035]"}`}>
                    <button className="flex w-full items-center gap-[14px] border-0 bg-transparent px-[18px] py-4 text-left" onClick={() => setOpenFeature(isOpen ? null : i)} aria-expanded={isOpen}>
                      <div
                        style={{
                          width: 36, height: 36, borderRadius: 10,
                          background: "rgba(99,102,241,0.2)", color: "#818cf8",
                          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}
                      >
                        {f.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14.5, fontWeight: 700, color: "#f1f5f9" }}>{f.title}</div>
                        {!isOpen && (
                          <div style={{ fontSize: 12.5, color: "#64748b", fontWeight: 400, marginTop: 3, lineHeight: 1.5 }}>
                            {f.short}
                          </div>
                        )}
                      </div>
                      <span className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-bold tracking-[0.02em] text-indigo-400 transition-transform duration-[250ms] ${isOpen ? "rotate-90" : ""}`}>
                        <FiArrowRight size={13} />
                      </span>
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-[280ms] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <p style={{ margin: 0, padding: "0 18px 18px 68px", fontSize: 13, color: "#94a3b8", fontWeight: 400, lineHeight: 1.7 }}>
                          {f.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "90px 40px" }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 45 }}>
            <div
              style={{
                display: "inline-flex", alignItems: "center", gap: 7,
                background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.25)",
                borderRadius: 99, padding: "5px 13px", marginBottom: 16,
              }}
            >
              <FiActivity size={13} color="#818cf8" />
              <span style={{ fontSize: 11.5, fontWeight: 600, color: "#a5b4fc", letterSpacing: "0.03em" }}>
                SIMPLE OUTREACH WORKFLOW
              </span>
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 700, color: "#f1f5f9", margin: "0 0 10px", letterSpacing: "-0.02em" }}>
              How MailTracker Works
            </h2>
            <p style={{ fontSize: 14.5, color: "#64748b", fontWeight: 400, maxWidth: 560, margin: "0 auto", lineHeight: 1.7 }}>
              From your first application email to follow-ups and recruiter
              replies, MailTracker keeps your whole job search organized.
            </p>
          </div>
        </Reveal>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {[
            { number: "01", title: "Create your application", desc: "Write a personalized application email or reuse one of your saved templates." },
            { number: "02", title: "Apply at scale", desc: "Send individual applications to multiple recruiters without exposing other recipients." },
            { number: "03", title: "Track engagement", desc: "See resume/link clicks, recorded replies and your overall job search performance." },
            { number: "04", title: "Follow up", desc: "Applications with no reply recorded after 7 days appear in your follow-up queue." },
          ].map((step, index) => (
            <Reveal key={index} delay={index * 60}>
              <div style={{ borderLeft: "2px solid rgba(129,140,248,0.35)", paddingLeft: 16, minHeight: 150 }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#334155", letterSpacing: "-0.02em", marginBottom: 10 }}>
                  {step.number}
                </div>
                <h3 style={{ fontSize: 14.5, fontWeight: 700, color: "#f1f5f9", margin: "0 0 8px" }}>{step.title}</h3>
                <p style={{ fontSize: 12.5, color: "#64748b", fontWeight: 400, margin: 0, lineHeight: 1.65 }}>{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* BEFORE / AFTER */}
      <div style={{ background: "rgba(255,255,255,0.015)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "90px 40px" }}>
          <Reveal>
            <h2 style={{ textAlign: "center", fontSize: 26, fontWeight: 700, color: "#f1f5f9", margin: "0 0 40px", letterSpacing: "-0.02em" }}>
              Job hunting, without the chaos
            </h2>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Reveal delay={60}>
              <div className="rounded-2xl border border-white/[0.08] px-6 py-[26px]" style={{ background: "rgba(248,113,113,0.05)", borderColor: "rgba(248,113,113,0.18)" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#fca5a5", marginBottom: 14, letterSpacing: "0.02em" }}>
                  WITHOUT MAILTRACKER
                </div>
                {[
                  "Retyping the same cover letter for every company",
                  "Losing track of who you've already applied to",
                  "Forgetting to follow up until it's too late",
                  "No idea if a recruiter even opened your resume",
                ].map((line, i) => (
                  <div className="flex items-start gap-[10px] py-[9px] text-[13.5px] leading-[1.6]" key={i}>
                    <FiX size={15} color="#f87171" style={{ marginTop: 2, flexShrink: 0 }} />
                    <span style={{ color: "#94a3b8" }}>{line}</span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="rounded-2xl border border-white/[0.08] px-6 py-[26px]" style={{ background: "rgba(129,140,248,0.06)", borderColor: "rgba(129,140,248,0.25)" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 14, letterSpacing: "0.02em" }}>
                  WITH MAILTRACKER
                </div>
                {[
                  "Save your pitch once, reuse it for every batch",
                  "One dashboard tracking every application",
                  "Unanswered applications go to a follow-up queue",
                  "Know the moment a recruiter clicks your resume",
                ].map((line, i) => (
                  <div className="flex items-start gap-[10px] py-[9px] text-[13.5px] leading-[1.6]" key={i}>
                    <FiCheck size={15} color="#818cf8" style={{ marginTop: 2, flexShrink: 0 }} />
                    <span style={{ color: "#cbd5e1" }}>{line}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "90px 40px" }}>
        <Reveal>
          <h2 style={{ textAlign: "center", fontSize: 26, fontWeight: 700, color: "#f1f5f9", marginBottom: 10, letterSpacing: "-0.02em" }}>
            Frequently asked questions
          </h2>
          <p style={{ textAlign: "center", fontSize: 14.5, color: "#64748b", fontWeight: 400, marginBottom: 36 }}>
            Everything else you might want to know before you start.
          </p>
        </Reveal>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {faqs.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <Reveal key={i} delay={i * 40}>
                <div className={`overflow-hidden rounded-[14px] border bg-white/[0.035] transition-colors duration-200 ${isOpen ? "border-indigo-400/30" : "border-white/[0.08]"}`}>
                  <button className="flex w-full items-center justify-between gap-[14px] border-0 bg-transparent px-[18px] py-4 text-left" onClick={() => setOpenFaq(isOpen ? null : i)} aria-expanded={isOpen}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>{item.q}</span>
                    <FiChevronDown size={17} color="#64748b" className={`shrink-0 transition-transform duration-[250ms] ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-[250ms] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p style={{ margin: 0, padding: "0 18px 18px", fontSize: 13, color: "#94a3b8", fontWeight: 400, lineHeight: 1.7 }}>
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Final CTA — only other CTA pair on the page */}
      <Reveal>
        <div style={{ textAlign: "center", padding: "10px 40px 90px" }}>
          <div
            style={{
              display: "inline-block", background: "rgba(99,102,241,0.1)",
              border: "1px solid rgba(99,102,241,0.2)", borderRadius: 20, padding: "42px 60px",
            }}
          >
            <h2 style={{ fontSize: 25, fontWeight: 700, color: "#f1f5f9", margin: "0 0 10px", letterSpacing: "-0.02em" }}>
              Ready to land more interviews?
            </h2>
            <p style={{ fontSize: 14, color: "#64748b", fontWeight: 400, margin: "0 0 26px" }}>
              Start managing your job applications, recruiter replies, and followups from one place.
            </p>
            <div style={{ display: "flex", gap: 4, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
              <button onClick={handleGoogleAuth} className="inline-flex items-center justify-center gap-[10px] rounded-[11px] border border-[#dadce0] bg-white px-[26px] py-[13px] text-[14.5px] font-semibold text-[#3c4043] shadow-[0_2px_4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:-translate-y-px hover:bg-[#f8f9fa] hover:shadow-[0_4px_10px_rgba(0,0,0,0.14)]">
                <FcGoogle size={19} />
                Create your free account
              </button>
              <button onClick={handleDemo} className="inline-flex items-center gap-[6px] bg-transparent px-[6px] py-[13px] text-[14px] font-semibold text-slate-400 transition-colors duration-200 hover:text-indigo-200 [&>svg]:transition-transform [&>svg]:duration-200 hover:[&>svg]:translate-x-[3px]" type="button">
                or explore the demo <FiArrowRight size={14} />
              </button>
            </div>
            <p style={{ fontSize: 11, color: "#475569", fontWeight: 500, marginTop: 14 }}>
              Free forever · No credit card needed
            </p>
          </div>
        </div>
      </Reveal>

      {/* Footer */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "30px 40px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 16 }}>
          <a
            href="#"
            aria-label="GitHub"
            className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.04] text-slate-400 transition-all duration-200 hover:border-indigo-400/35 hover:text-indigo-200"
          >
            <FiGithub size={15} />
          </a>
          <a
            href="#"
            aria-label="LinkedIn"
            className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.04] text-slate-400 transition-all duration-200 hover:border-indigo-400/35 hover:text-indigo-200"
          >
            <FiLinkedin size={15} />
          </a>
        </div>
        <div style={{ color: "#64748b", fontSize: 13 }}>
          <span>© {new Date().getFullYear()} Mail Tracker — built to help you get hired faster</span>
          <div style={{ marginTop: 8 }}>
            <a href="/privacy" style={{ color: "#818cf8", marginRight: 16, textDecoration: "none" }}>Privacy Policy</a>
            <a href="/terms" style={{ color: "#818cf8", textDecoration: "none" }}>Terms of Service</a>
          </div>
        </div>
      </div>

      <ExitIntentNudge onExploreDemo={handleDemo} />
    </div>
  );
};

export default LandingPage;