import { FiChevronLeft } from "react-icons/fi";
import Logo, { Postmark } from "../components/common/Logo.jsx";

const POINTS = [
  "Send each recruiter their own personal email.",
  "See when someone clicks your resume link.",
  "Get a follow-up queue for every application with no reply recorded after 7 days.",
];

const AuthLayout = ({ children, onBack }) => (
  <div className="grid min-h-screen bg-paper lg:grid-cols-[1fr_460px]">
    <div className="flex flex-col px-6 py-6 sm:px-10">
      <div className="flex items-center justify-between">
        <Logo />
        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
          >
            <FiChevronLeft size={14} /> Back
          </button>
        )}
      </div>
      <div className="flex flex-1 items-center justify-center py-12">
        <div className="w-full max-w-[380px] animate-rise">{children}</div>
      </div>
    </div>

    <aside className="hidden flex-col justify-between bg-ink px-10 py-10 text-white lg:flex">
      <Postmark size={44} className="text-stamp" />
      <div>
        <p className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
          Your job search,
          <br />
          in one ledger.
        </p>
        <ul className="mt-8 flex flex-col border-t border-white/15">
          {POINTS.map((point, i) => (
            <li
              key={point}
              className="flex gap-4 border-b border-white/15 py-3.5 text-[13.5px] leading-relaxed text-white/75"
            >
              <span className="font-mono text-[11.5px] text-white/45">
                {String(i + 1).padStart(2, "0")}
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>
      <p className="font-mono text-[11px] text-white/40">Sends from your own Gmail address.</p>
    </aside>
  </div>
);

export default AuthLayout;
