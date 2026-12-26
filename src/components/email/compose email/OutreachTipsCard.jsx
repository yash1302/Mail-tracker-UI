const TIPS = [
  "Personalise the opening line",
  "Keep it under 150 words",
  "Ask for one clear next step",
  "Follow up after 7 days",
];

const OutreachTipsCard = () => (
  <section className="rounded-lg border border-line bg-surface p-4">
    <h3 className="label-caps mb-3">Before you send</h3>
    <ol className="flex flex-col gap-2.5">
      {TIPS.map((tip, i) => (
        <li key={tip} className="flex items-baseline gap-3">
          <span className="font-mono text-[11px] text-stamp">{String(i + 1).padStart(2, "0")}</span>
          <p className="text-[13px] leading-relaxed text-ink-2">{tip}</p>
        </li>
      ))}
    </ol>
  </section>
);

export default OutreachTipsCard;
