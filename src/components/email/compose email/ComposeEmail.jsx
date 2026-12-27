import { useState } from "react";
import EmailFormCard from "./EmailFormCard.jsx";
import OutreachTipsCard from "./OutreachTipsCard.jsx";

const ComposeEmail = () => {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [allTo, setAllTo] = useState([]);

  return (
    <div className="grid grid-cols-1 items-start gap-5 md:h-full md:overflow-hidden xl:grid-cols-[1fr_300px]">
      <EmailFormCard
        setSubject={setSubject}
        setBody={setBody}
        setAllTo={setAllTo}
        allTo={allTo}
        subject={subject}
        body={body}
      />
      <div className="hidden flex-col gap-4 overflow-y-auto xl:flex">
        <OutreachTipsCard />
      </div>
    </div>
  );
};

export default ComposeEmail;
