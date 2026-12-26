export const Postmark = ({ size = 28, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="12" cy="16" r="9.5" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="16" r="5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
    <path
      d="M17 11c2.5-1.6 5-1.6 7.5 0s5 1.6 7.5 0M17 16c2.5-1.6 5-1.6 7.5 0s5 1.6 7.5 0M17 21c2.5-1.6 5-1.6 7.5 0s5 1.6 7.5 0"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const Logo = ({ className = "", light = false }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <Postmark size={26} className="text-stamp" />
    <span
      className={`text-[15px] font-semibold tracking-[-0.01em] ${light ? "text-white" : "text-ink"}`}
    >
      Mail Tracker
    </span>
  </span>
);

export default Logo;
