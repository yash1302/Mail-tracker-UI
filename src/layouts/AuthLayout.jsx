import { FiChevronLeft } from "react-icons/fi";
import Logo, { Postmark } from "../components/common/Logo.jsx";

const POINTS = [
  "Send each recruiter their own personal email.",
  "See when someone clicks your resume link.",
  "Get a follow-up queue for every application with no reply recorded after 7 days.",
];

const AuthLayout = ({ children, onBack }) => (
  <div className="grid min-h-svh bg-paper lg:grid-cols-[1fr_460px]">
    {/* Phones: a 56px app bar with Back on the left and the logo on the right,
        then the form top-aligned so the keyboard never covers it. md+ unchanged. */}
    <div className="flex flex-col px-6 pb-8 sm:px-10 md:py-6">
      <div className="flex items-center justify-between max-md:-mx-4 max-md:h-14 max-md:flex-row-reverse">
        <Logo className="max-md:pr-2" />
        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink max-md:h-11 max-md:px-2.5 max-md:py-0 max-md:text-[15px] max-md:text-ink-2"
          >
            <FiChevronLeft size={14} className="max-md:h-5 max-md:w-5" /> Back
          </button>
        )}
      </div>
      <div className="flex flex-1 items-start justify-center pt-6 md:items-center md:py-12">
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
