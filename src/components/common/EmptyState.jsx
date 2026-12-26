const EmptyState = ({ icon: Icon, title, description, action, className = "" }) => (
  <div className={`flex flex-col items-center justify-center text-center px-6 py-12 ${className}`}>
    {Icon && (
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-dashed border-line-strong text-ink-3">
        <Icon size={18} />
      </div>
    )}
    <p className="text-[14px] font-semibold text-ink">{title}</p>
    {description && (
      <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-ink-3">
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
