// Phones only: the part before the @ on one line, the gray @domain under it,
// each cut at its end with nothing after the "…", so no gap shows. Personalized
// sends often share one long domain, so the part before the @ is what tells the
// rows apart; the domain stays visible on its own line. Hidden from md up,
// where callers show the full address.
const SplitEmail = ({ email, className = "" }) => {
  const at = email.lastIndexOf("@");
  return (
    <span className={`flex min-w-0 flex-col leading-snug md:hidden ${className}`}>
      <span className="truncate">{at > 0 ? email.slice(0, at) : email}</span>
      {at > 0 && <span className="truncate text-[11px] text-ink-3">{email.slice(at)}</span>}
    </span>
  );
};

export default SplitEmail;
