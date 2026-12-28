import { useContext } from "react";
import { FcGoogle } from "react-icons/fc";
import { FiArrowRight, FiCheck, FiPlus, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { userContext } from "../context/userContext.js";
import ApplicationTimeline from "../components/Applicationtimeline.jsx";
import ExitIntentNudge from "../components/Exitintentnudge.jsx";
import Logo from "../components/common/Logo.jsx";

const FEATURES = [
  {
    title: "Bulk job applications",
    detail:
      "Add a list of recruiter or HR emails and Mail Tracker sends each one an individual, personalized application. Nobody sees the other companies you applied to.",
  },
  {
    title: "Drafts you can reuse",
    detail:
      "Write your pitch once and save it as a draft. Next time, pick the draft, add the recruiter list for that batch, and send.",
  },
  {
    title: "Resume and portfolio click tracking",
    detail:
      "Put your resume, portfolio, or LinkedIn link in your email and Mail Tracker logs every click, so you can see which recruiters opened it and when.",
  },
  {
    title: "Automatic follow-up queue",
    detail:
      "If no reply has been recorded for an application after 7 days, it's added to your follow-up queue. Before a follow-up goes out, you're asked whether they already replied.",
  },
  {
    title: "AI-written follow-ups",
    detail:
      "The AI looks at the application you sent and any replies you've recorded, then drafts a follow-up that refers to your original pitch and the role. You review it and send.",
  },
  {
    title: "Gmail add-on for replies",
    detail:
      "Open a recruiter's reply in Gmail with the Mail Tracker panel open and it's recorded against that application. You can also mark any application as replied yourself. Mail Tracker never reads the rest of your inbox.",
  },
  {
    title: "Job search analytics",
    detail:
      "One dashboard shows applications sent, replies recorded, followups sent, and your reply rate, so you can see which pitch is landing interviews.",
  },
  {
    title: "One-click followups",
    detail:
      "When your follow-up queue has applications in it, one click sends every pending follow-up. A 20-minute chore takes a few seconds.",
  },
];

const STEPS = [
  { title: "Write your application", desc: "Write a personalized email or reuse one of your saved drafts." },
  { title: "Send it to many", desc: "Each recruiter gets an individual email, with no other recipients visible." },
  { title: "Watch for clicks", desc: "See resume and link clicks, recorded replies, and your overall numbers." },
  { title: "Follow up", desc: "Applications with no reply recorded after 7 days appear in your queue." },
];

const WITHOUT = [
  "Retyping the same cover letter for every company",
  "Losing track of who you've already applied to",
  "Forgetting to follow up until it's too late",
  "No idea if a recruiter opened your resume link",
];

const WITH = [
  "Save your pitch once, reuse it for every batch",
  "One dashboard tracking every application",
  "Unanswered applications go to a follow-up queue",
  "See when a recruiter clicks your resume link",
];

const FAQS = [
  {
    q: "How does follow-up detection work for applications?",
    a: "Mail Tracker doesn't read your inbox. A reply counts once you open it in Gmail with the Mail Tracker add-on, or mark the application as replied. If no reply is recorded within 7 days, the application is added to your follow-up queue.",
  },
  {
    q: "Do recruiters see other companies I applied to?",
    a: "No. When you send to multiple recruiters, Mail Tracker sends each one an individual email. Nobody sees who else received it: there's no CC, no BCC and no shared list.",
  },
  {
    q: "How does resume/link click tracking work, and is it private?",
    a: "The resume, portfolio, or LinkedIn link you include is wrapped with a tracking redirect. When a recruiter clicks, we log it against that application. We only track link clicks, not email content or browsing behavior.",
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
    a: "Right now Mail Tracker connects through Google Sign-In and works with Gmail accounts. Support for other providers is on the roadmap.",
  },
];

// Phones: a 44px touch area around the 20px footer links (look unchanged).
const FOOTER_LINK =
  "hover:text-ink max-md:relative max-md:before:absolute max-md:before:-inset-x-2 max-md:before:-inset-y-3.5 max-md:before:content-['']";

const num = (i) => String(i + 1).padStart(2, "0");

const GoogleButton = ({ onClick, children, small = false }) => (
  <button
    type="button"
    onClick={onClick}
    // The small header button keeps its 32px look; on phones a 44px touch area surrounds it.
    // Very large text (page zoom 200%): the big buttons wrap and grow instead of spilling out.
    className={`inline-flex items-center justify-center gap-2.5 rounded-md border border-line-strong bg-surface font-medium text-ink transition-colors hover:bg-paper-2 ${
      small
        ? "h-8 px-3 max-md:shrink-0 max-md:whitespace-nowrap text-[13px] max-md:relative max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-[7px] max-md:before:content-['']"
        : "h-11 px-5 text-[14.5px] max-md:h-auto max-md:min-h-11 max-md:py-2.5 max-md:text-center"
    }`}
  >
    <FcGoogle size={small ? 15 : 19} className="max-md:shrink-0" />
    {children}
  </button>
);

const DemoLink = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="group inline-flex items-center gap-1.5 px-1 text-[14px] font-medium text-ink-2 transition-colors hover:text-ink max-md:min-h-11"
  >
    {children}
    <FiArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
  </button>
);

const Section = ({ label, title, intro, children }) => (
  <section className="border-t border-line py-14 md:py-20">
    <div className="grid gap-8 md:gap-10 lg:grid-cols-[280px_1fr]">
      <div>
        <p className="label-caps">{label}</p>
        <h2 className="mt-3 text-[28px] font-semibold max-md:text-[min(28px,calc((100vw-48px)/5.2))] leading-tight tracking-[-0.02em] text-ink">
          {title}
        </h2>
        {intro && <p className="mt-3 text-[14.5px] leading-relaxed text-ink-3">{intro}</p>}
      </div>
      <div>{children}</div>
    </div>
  </section>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const { enterDemoMode } = useContext(userContext);

  const handleGoogleAuth = () => {
    window.location.href = `${import.meta.env.VITE_BACKEND_URL}api/auth/googleSignin`;
  };

  const handleDemo = () => {
    enterDemoMode();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-svh bg-paper text-ink">
      {/* Sticks below the notch (body pads it at rest), and the paper strip above it
          hides the page scrolling under the notch. env() is 0 without one. */}
      <header className="sticky top-[env(safe-area-inset-top,0px)] z-40 border-b border-line bg-paper before:absolute before:inset-x-0 before:bottom-full before:h-[env(safe-area-inset-top,0px)] before:bg-paper">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 max-md:gap-3 sm:px-10">
          {/* Page zoom 200% on a small phone: only the mark fits beside Sign in. */}
          <Logo className="[&>span]:max-[259px]:hidden" />
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleDemo}
              className="hidden text-[13px] font-medium text-ink-2 hover:text-ink sm:block"
            >
              Try the demo
            </button>
            <GoogleButton small onClick={handleGoogleAuth}>
              Sign in
            </GoogleButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 max-md:[overflow-wrap:anywhere] sm:px-10">
        <section className="animate-rise pb-14 pt-12 sm:pt-28 md:pb-20">
          <p className="label-caps">For job seekers writing to recruiters and hiring managers</p>
          <h1 className="mt-6 max-w-4xl text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] text-ink max-sm:text-[min(44px,calc((100vw-48px)/5.6))] sm:text-[72px]">
            Turn job applications into{" "}
            <span className="underline decoration-stamp decoration-[5px] underline-offset-10">
              interview calls.
            </span>
          </h1>
          <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ink-2">
            Send applications at scale, see when a recruiter clicks your resume link, and get a
            follow-up queue for every application with no reply recorded after 7 days.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1 md:gap-y-4">
            <GoogleButton onClick={handleGoogleAuth}>Continue with Google</GoogleButton>
            <DemoLink onClick={handleDemo}>Explore the demo</DemoLink>
          </div>
          <p className="mt-4 font-mono text-[11.5px] text-ink-3">
            Free forever · No credit card needed
          </p>

          <figure className="mt-14 max-w-2xl md:mt-20 border-l-2 border-stamp pl-5">
            <blockquote className="text-[16px] leading-relaxed text-ink-2">
              &ldquo;Built this after losing track of 40+ applications in a spreadsheet. Now every
              follow-up happens on its own.&rdquo;
            </blockquote>
            <figcaption className="mt-2 font-mono text-[11.5px] text-ink-3">
              Yashvardhan, creator
            </figcaption>
          </figure>
        </section>

        <section className="border-t border-line py-14 md:py-20">
          <p className="label-caps">The life of one application</p>
          <div className="mt-8 md:mt-4">
            <ApplicationTimeline />
          </div>
        </section>

        <Section
          label="Features"
          title="Everything in one place"
          intro="No more juggling Gmail tabs, spreadsheets, and job-tracker sheets."
        >
          <ol className="grid gap-x-10 sm:grid-cols-2">
            {FEATURES.map((f, i) => (
              <li key={f.title} className="flex gap-4 border-t border-line py-6">
                <span className="pt-0.5 font-mono text-[12px] text-stamp">{num(i)}</span>
                <div>
                  <h3 className="text-[15px] font-semibold text-ink">{f.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-3">{f.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          label="How it works"
          title="Four steps, start to finish"
          intro="From your first application email to follow-ups and recorded replies."
        >
          <ol className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-t-2 border-ink pt-4">
                <span className="font-mono text-[12px] text-ink-3">{num(i)}</span>
                <h3 className="mt-2 text-[15px] font-semibold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-3">{step.desc}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section label="Before and after" title="Job hunting, without the chaos">
          <div className="grid gap-10 sm:grid-cols-2">
            {[
              ["Without Mail Tracker", WITHOUT, FiX, "text-ink-3"],
              ["With Mail Tracker", WITH, FiCheck, "text-stamp"],
            ].map(([heading, lines, Icon, iconClass]) => (
              <div key={heading}>
                <p className="label-caps">{heading}</p>
                <ul className="mt-3">
                  {lines.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-3 border-b border-line py-3 text-[14px] leading-relaxed text-ink-2"
                    >
                      <Icon size={15} className={`mt-1 shrink-0 ${iconClass}`} />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section
          label="FAQ"
          title="Questions"
          intro="Everything else you might want to know before you start."
        >
          <div className="border-t border-line">
            {FAQS.map((item) => (
              <details key={item.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium text-ink pointer-coarse:select-none pointer-coarse:active:opacity-70 [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <FiPlus
                    size={16}
                    className="shrink-0 text-ink-3 transition-transform group-open:rotate-45"
                  />
                </summary>
                <p className="max-w-2xl pb-5 text-[14px] leading-relaxed text-ink-2">{item.a}</p>
              </details>
            ))}
          </div>
        </Section>

        <section className="border-t border-line py-16 md:py-24">
          <h2 className="max-w-2xl text-[36px] font-semibold leading-tight tracking-[-0.03em] text-ink max-sm:text-[min(36px,calc((100vw-48px)/5.2))] sm:text-[44px]">
            Ready to land more interviews?
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-3">
            Manage your job applications, recorded replies, and followups from one place.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 md:gap-y-4">
            <GoogleButton onClick={handleGoogleAuth}>Create your free account</GoogleButton>
            <DemoLink onClick={handleDemo}>or explore the demo</DemoLink>
          </div>
          <p className="mt-4 font-mono text-[11.5px] text-ink-3">
            Free forever · No credit card needed
          </p>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-[13px] text-ink-3 sm:px-10">
          <span>© {new Date().getFullYear()} Mail Tracker. Built to help you get hired faster.</span>
          <nav className="flex gap-5">
            <a href="/privacy" className={FOOTER_LINK}>
              Privacy Policy
            </a>
            <a href="/terms" className={FOOTER_LINK}>
              Terms of Service
            </a>
            <a href="/support" className={FOOTER_LINK}>
              Support
            </a>
          </nav>
        </div>
      </footer>

      <ExitIntentNudge onExploreDemo={handleDemo} />
    </div>
  );
};

export default LandingPage;
