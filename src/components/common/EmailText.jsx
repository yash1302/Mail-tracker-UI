// Cuts a long address in the middle, so the domain stays visible:
// "first.last+bil…@example.com". The local part gives way first; the domain
// is cut only when it can't fit on its own.
const EmailText = ({ email }) => {
  const at = email.lastIndexOf("@");
  if (at <= 0) return <span className="truncate">{email}</span>;
  return (
    <span className="flex min-w-0">
      <span className={`${at > 4 ? "min-w-[4ch]" : "min-w-0"} truncate`}>
        {email.slice(0, at)}
      </span>
      <span
        className={`${at > 4 ? "max-w-[calc(100%-4ch)]" : "max-w-full"} shrink-0 truncate`}
      >
        {email.slice(at)}
      </span>
    </span>
  );
};

export default EmailText;
