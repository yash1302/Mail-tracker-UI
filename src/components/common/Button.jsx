import { FiLoader } from "react-icons/fi";

const VARIANTS = {
  primary: "bg-ink text-white border-ink hover:bg-ink-2 hover:border-ink-2",
  accent: "bg-stamp text-white border-stamp hover:bg-stamp-dark hover:border-stamp-dark",
  secondary: "bg-surface text-ink border-line hover:border-line-strong hover:bg-paper",
  ghost: "bg-transparent text-ink-2 border-transparent hover:bg-paper-2 hover:text-ink",
  danger: "bg-bad text-white border-bad hover:bg-[#8f1c13] hover:border-[#8f1c13]",
  "danger-ghost": "bg-transparent text-bad border-transparent hover:bg-bad-tint",
};

const SIZES = {
  sm: "h-7 px-2.5 text-[12px] gap-1.5",
  md: "h-9 px-3.5 text-[13px] gap-2",
  lg: "h-11 px-5 text-[14px] gap-2",
  icon: "h-8 w-8 justify-center",
};

const Button = ({
  variant = "secondary",
  size = "md",
  icon: Icon,
  loading = false,
  disabled,
  href,
  className = "",
  children,
  ...rest
}) => {
  const classes = `inline-flex items-center shrink-0 whitespace-nowrap rounded-md border font-medium transition-colors disabled:opacity-45 disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const iconSize = size === "lg" ? 16 : size === "sm" ? 13 : 14;
  const content = (
    <>
      {loading ? (
        <FiLoader size={iconSize} className="animate-spin" />
      ) : (
        Icon && <Icon size={iconSize} />
      )}
      {children}
    </>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
};

export default Button;
