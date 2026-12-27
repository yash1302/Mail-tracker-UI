import { FiArrowRight, FiChevronRight } from "react-icons/fi";
import Button from "../common/Button.jsx";

// A Dashboard list. From md up it is exactly the shared Panel (bordered card,
// header with "View all →"). Below md it is an inset-grouped section like a
// native app: title and a 44px "See all ›" above the card, and the panel takes
// its natural height so the page scrolls once.
// phoneMeta: show the meta on phones too (off when it counts rows phones don't show).
const DashboardPanel = ({ title, meta, phoneMeta = true, onSeeAll, className = "", bodyClassName = "", children, ...rest }) => (
  <section
    {...rest}
    className={`flex min-h-0 flex-col max-md:gap-1.5 md:rounded-lg md:border md:border-line md:bg-surface ${className}`}
  >
    <header className="flex shrink-0 items-center justify-between gap-3 px-1 md:h-12 md:border-b md:border-line md:px-4">
      <div className="flex min-w-0 items-baseline gap-2">
        <h2 className="truncate text-[13.5px] font-semibold text-ink">{title}</h2>
        {meta && (
          <span className={`font-mono text-[11px] text-ink-3 ${phoneMeta ? "" : "max-md:hidden"}`}>{meta}</span>
        )}
      </div>
      <button
        type="button"
        onClick={onSeeAll}
        className="-mr-2 flex h-11 shrink-0 items-center gap-0.5 rounded-md px-2 text-[13px] font-medium text-stamp transition-opacity duration-100 active:opacity-60 md:hidden"
      >
        See all <FiChevronRight size={15} aria-hidden="true" />
      </button>
      <Button variant="ghost" size="sm" onClick={onSeeAll} className="max-md:hidden">
        View all <FiArrowRight size={13} />
      </Button>
    </header>
    <div
      className={`max-md:overflow-hidden max-md:rounded-xl max-md:border max-md:border-line max-md:bg-surface md:min-h-0 md:flex-1 ${bodyClassName}`}
    >
      {children}
    </div>
  </section>
);

export default DashboardPanel;
