import Logo from "../components/common/Logo.jsx";

const SUPPORT_EMAIL = "jadhavyash623@gmail.com";

const SECTIONS = [
  [
    "Set up the Gmail add-on",
    "Sign in to Mail Tracker, open Settings and connect your Gmail account. Then install the Mail Tracker add-on in that same Gmail account.",
  ],
  [
    "Record a reply",
    "Open the reply in Gmail and click the Mail Tracker icon in the right side panel. If the reply belongs to an email you sent with Mail Tracker, it is recorded. Replies are not recorded until you open them this way.",
  ],
  [
    "The panel says my account is not connected",
    "Connect the Gmail address shown in the panel from Settings on this website, then open the email again.",
  ],
  [
    "The panel says the email is not tracked",
    "Only emails sent with Mail Tracker are tracked. Nothing is saved from any other email.",
  ],
  [
    "Remove Mail Tracker's access",
    "Open your Google Account, go to third-party connections and remove Mail Tracker. To delete your Mail Tracker account and data, email us.",
  ],
];

const Support = () => (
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
          Support
        </h1>
        <p className="mt-2 text-[15px] leading-7 text-ink-2">
          Need help or want to report a problem? Email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-ink underline">
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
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

export default Support;
