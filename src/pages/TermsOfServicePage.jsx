import Logo from "../components/common/Logo.jsx";

const SECTIONS = [
  ["Acceptance", "By using this application, you agree to these terms."],
  ["Use of Service", "You agree to use the app only for lawful purposes."],
  ["User Accounts", "You are responsible for maintaining your account and activity."],
  [
    "Google Integration",
    "This application integrates with Google services and must be used in compliance with their policies.",
  ],
  ["Termination", "We may suspend or terminate access if terms are violated."],
  ["Limitation of Liability", "We are not liable for damages resulting from use of this service."],
  ["Changes", "Terms may be updated at any time."],
  ["Contact", "jadhavyash623@gmail.com"],
];

const TermsOfService = () => (
  <main className="min-h-svh bg-paper px-6 py-10">
    <article className="mx-auto max-w-2xl max-md:[overflow-wrap:anywhere]">
      <a
        href="/landing"
        aria-label="Mail Tracker home"
        className="max-md:relative max-md:before:absolute max-md:before:-inset-3 max-md:before:content-['']"
      >
        <Logo />
      </a>
      <header className="mb-10 mt-12 border-b border-line pb-8">
        <h1 className="text-[36px] font-semibold leading-tight tracking-[-0.025em] text-ink">
          Terms of Service
        </h1>
        <p className="mt-2 font-mono text-[12px] text-ink-3">Last updated: April 2026</p>
      </header>
      <div className="space-y-8 text-[15px] leading-7 text-ink-2">
        {SECTIONS.map(([title, body]) => (
          <section key={title}>
            <h2 className="mb-2 text-[19px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
    </article>
  </main>
);

export default TermsOfService;
