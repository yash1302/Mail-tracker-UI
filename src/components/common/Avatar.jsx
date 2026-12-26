const SIZES = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-8 w-8 text-[12px]",
  lg: "h-10 w-10 text-[14px]",
};

const Avatar = ({ name = "", size = "md", className = "" }) => {
  const initials =
    name
      .trim()
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-md border border-line bg-paper font-mono font-medium text-ink-2 ${SIZES[size]} ${className}`}
    >
      {initials}
    </span>
  );
};

export default Avatar;
