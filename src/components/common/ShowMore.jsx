import Button from "./Button.jsx";
import { formatCount } from "../../utils/recipient.js";

export const PAGE_SIZE = 50;

// Footer for long lists rendered a page at a time. Renders nothing once
// everything is shown.
const ShowMore = ({ shown, total, onMore }) => {
  if (total <= shown) return null;
  return (
    <div className="flex items-center justify-center gap-3 px-5 py-3">
      <Button size="sm" onClick={onMore} className="max-md:h-9 max-md:px-3.5">
        Show {formatCount(Math.min(PAGE_SIZE, total - shown))} more
      </Button>
      <span className="font-mono text-[11px] text-ink-3">
        {formatCount(shown)} of {formatCount(total)}
      </span>
    </div>
  );
};

export default ShowMore;
