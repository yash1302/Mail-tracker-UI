const SIZES = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-8 w-8 text-[12px]",
  lg: "h-10 w-10 text-[14px]",
};

const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "phd", "md"]);

// First and last word of a name, or of an email's local part, by their first
// letter. Emoji, digits and suffixes ("Montgomery III") are skipped, and the
// /u regex takes whole code points, so astral letters never split in half.
const initials = (name = "") => {
  const source = name.includes("@") ? name.split("@")[0] : name;
  const letters = source
    .split(/[\s._+-]+/)
    .filter((word) => !SUFFIXES.has(word.toLowerCase().replace(/\.$/, "")))
    .map((word) => word.match(/\p{L}/u)?.[0])
    .filter(Boolean);
  if (!letters.length) return "?";
  const picked = letters.length > 1 ? [letters[0], letters.at(-1)] : letters;
  return picked.join("").toLocaleUpperCase();
};

// `fallback` replaces the "?" shown when the name has no letters (or is empty).
const Avatar = ({ name = "", size = "md", className = "", fallback }) => {
  const text = initials(name);
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-md border border-line bg-paper font-mono font-medium text-ink-2 ${SIZES[size]} ${className}`}
    >
      {text === "?" && fallback ? fallback : text}
    </span>
  );
};

export default Avatar;
