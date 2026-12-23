// Replies are only recorded when the user opens them with the Gmail add-on or
// marks the thread as replied, so "false" means "none recorded", not "none".
export const hasRecordedReply = (thread) =>
  !!thread &&
  (!!thread.isReplied ||
    !!thread.messages?.some((m) => m.type === "reply" || m.isReplied));

export const getThreadGmailUrl = (thread) =>
  thread?.gmailUrl ||
  thread?.messages?.findLast((m) => m.gmailUrl)?.gmailUrl ||
  "";
