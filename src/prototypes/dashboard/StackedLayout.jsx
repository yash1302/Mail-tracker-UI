// Layout 1 "Stacked": the desktop order and pieces, made to scroll once.
// Every panel takes its natural height and shows 3 items; "View all" stays in
// its header. The add-on banner stacks its buttons under the text.
import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Postmark } from "../../components/common/Logo.jsx";
import Panel from "../../components/common/Panel.jsx";
import Button from "../../components/common/Button.jsx";
import AnalyticsCards from "../../components/dashboard/AnalyticsCards.jsx";
import FollowUpRow from "../../components/followups/FollowUpRow.jsx";
import OutreachTable from "../../components/common/OutreachTable.jsx";
import { BANNER_TEXT, BANNER_TITLE, KPI, LEADS, OUTREACH, PHONE_LIMIT, simulated, toFollowupMail } from "./shared.js";
import InstallButton from "./InstallButton.jsx";

const Banner = ({ onDismiss }) => (
  <div className="flex flex-col gap-3 rounded-lg border border-line border-l-[3px] border-l-stamp bg-surface px-4 py-3">
    <div className="flex items-start gap-3">
      <Postmark size={26} className="mt-0.5 shrink-0 text-stamp" />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold text-ink">{BANNER_TITLE}</p>
        <p className="text-[12.5px] leading-relaxed text-ink-3">{BANNER_TEXT}</p>
      </div>
    </div>
    {/* Material banner: actions on their own row, at the end. */}
    <div className="flex justify-end gap-2">
      <Button variant="ghost" onClick={onDismiss}>Not now</Button>
      <InstallButton />
    </div>
  </div>
);

const StackedLayout = ({ openMail, openFollowup }) => {
  const navigate = useNavigate();
  const [banner, setBanner] = useState(true);
  const [period, setPeriod] = useState("7d");

  return (
    <div className="flex flex-col gap-6 pb-5">
      {banner && <Banner onDismiss={() => setBanner(false)} />}

      <AnalyticsCards kpi={KPI} onRefresh={simulated} analyticsFilter={period} setAnalyticsFilter={setPeriod} />

      <div className="flex flex-col gap-4">
        <Panel
          title="Needs a follow-up"
          meta={LEADS.length}
          action={
            <Button variant="ghost" size="sm" onClick={() => navigate("/followups")}>
              View all <FiArrowRight size={13} />
            </Button>
          }
        >
          {LEADS.slice(0, PHONE_LIMIT).map((lead) => (
            <FollowUpRow
              key={lead.followUpId}
              row={lead}
              compact
              openCompose={(l) => openFollowup(toFollowupMail(l))}
              handlegetFollowUpsApi={() => {}}
            />
          ))}
        </Panel>

        <Panel
          title="Recent outreach"
          meta={`last ${Math.min(PHONE_LIMIT, OUTREACH.length)}`}
          action={
            <Button variant="ghost" size="sm" onClick={() => navigate("/send_mail")}>
              View all <FiArrowRight size={13} />
            </Button>
          }
        >
          <OutreachTable recentOutreachPreview={OUTREACH.slice(0, PHONE_LIMIT)} setViewMail={openMail} />
        </Panel>
      </div>
    </div>
  );
};

export default StackedLayout;
