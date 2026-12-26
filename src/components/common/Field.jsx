import { FiChevronDown } from "react-icons/fi";

export const fieldClass =
  "w-full h-9 rounded-md border border-line bg-surface px-3 text-[13px] text-ink placeholder:text-ink-3 outline-none transition-colors hover:border-line-strong focus:border-ink disabled:bg-paper disabled:text-ink-3";

export const Label = ({ htmlFor, hint, children }) => (
  <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-2">
    <span className="text-[12.5px] font-medium text-ink-2">{children}</span>
    {hint && <span className="text-[11.5px] text-ink-3">{hint}</span>}
  </label>
);

export const Input = ({ className = "", ...rest }) => (
  <input className={`${fieldClass} ${className}`} {...rest} />
);

export const Textarea = ({ className = "", ...rest }) => (
  <textarea
    className={`${fieldClass} h-auto min-h-24 py-2 leading-relaxed resize-y ${className}`}
    {...rest}
  />
);

export const Select = ({ className = "", children, ...rest }) => (
  <div className={`relative ${className}`}>
    <select className={`${fieldClass} appearance-none pr-8`} {...rest}>
      {children}
    </select>
    <FiChevronDown
      size={14}
      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3"
    />
  </div>
);
