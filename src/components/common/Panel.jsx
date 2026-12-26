const Panel = ({ title, meta, action, className = "", bodyClassName = "", children }) => (
  <section
    className={`flex flex-col min-h-0 rounded-lg border border-line bg-surface ${className}`}
  >
    {(title || action) && (
      <header className="flex items-center justify-between gap-3 px-4 h-12 border-b border-line shrink-0">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2 className="text-[13.5px] font-semibold text-ink truncate">{title}</h2>
          {meta && <span className="font-mono text-[11px] text-ink-3">{meta}</span>}
        </div>
        {action}
      </header>
    )}
    <div className={`flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
  </section>
);

export default Panel;
