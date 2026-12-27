// A file name that truncates in the middle, so the version and extension at
// the end stay visible ("Q3-report…v12-final.pdf"). The full name is the title.
// `wrapOnPhone`: below md the full name wraps instead, for lists where names
// often differ only in the middle ("case_study_01…", "case_study_02…") and a
// phone row is too narrow for the middle cut to show the difference.
const FileName = ({ name = "", className = "", wrapOnPhone = false }) => {
  const chars = Array.from(name);
  const ext = name.includes(".") ? name.length - name.lastIndexOf(".") : 0;
  const keep = chars.length > 20 ? Math.min(ext + 8, Math.floor(chars.length / 2)) : 0;
  const head = chars.slice(0, chars.length - keep).join("");
  const tail = keep ? chars.slice(-keep).join("") : "";

  const cut = (
    <span title={name} className={`flex min-w-0 ${wrapOnPhone ? "max-md:hidden" : ""} ${className}`}>
      <span className="truncate">{head}</span>
      {tail && <span className="shrink-0 whitespace-pre">{tail}</span>}
    </span>
  );
  if (!wrapOnPhone) return cut;

  return (
    <>
      <span className={`block min-w-0 text-left [overflow-wrap:anywhere] md:hidden ${className}`}>{name}</span>
      {cut}
    </>
  );
};

export default FileName;
