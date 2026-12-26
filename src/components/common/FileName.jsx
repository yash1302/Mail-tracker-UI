// A file name that truncates in the middle, so the version and extension at
// the end stay visible ("Q3-report…v12-final.pdf"). The full name is the title.
const FileName = ({ name = "", className = "" }) => {
  const chars = Array.from(name);
  const ext = name.includes(".") ? name.length - name.lastIndexOf(".") : 0;
  const keep = chars.length > 20 ? Math.min(ext + 8, Math.floor(chars.length / 2)) : 0;
  const head = chars.slice(0, chars.length - keep).join("");
  const tail = keep ? chars.slice(-keep).join("") : "";

  return (
    <span title={name} className={`flex min-w-0 ${className}`}>
      <span className="truncate">{head}</span>
      {tail && <span className="shrink-0 whitespace-pre">{tail}</span>}
    </span>
  );
};

export default FileName;
