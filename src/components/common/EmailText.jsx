// Cuts a long address in the middle, so the domain stays visible:
// "first.last+bil…@example.com". The local part gives way first; the domain
// is cut only when it can't fit on its own.
const EmailText = ({ email }) => {
  const at = email.lastIndexOf("@");
  if (at <= 0) return <span className="truncate">{email}</span>;
  // A local part of 4 characters or fewer ("hr@…") is never cut: "h…@" says
  // nothing, so the domain gives way instead.
  const short = at <= 4;
  return (
    <span className="flex min-w-0">
      <span className={short ? "shrink-0" : "min-w-[4ch] truncate"}>{email.slice(0, at)}</span>
      <span className={short ? "min-w-0 truncate" : "max-w-[calc(100%-4ch)] shrink-0 truncate"}>
        {email.slice(at)}
      </span>
    </span>
  );
};

export default EmailText;
