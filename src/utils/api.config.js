export const API_URL = import.meta.env.VITE_BACKEND_URL;

// Google Workspace Marketplace page of the add-on. Empty until it is published.
export const ADDON_INSTALL_URL =
  import.meta.env.VITE_ADDON_INSTALL_URL?.trim() || "";

export const apiConfig = {
  USER_SINGUP: "/api/auth/signup",
  USER_LOGIN: "/api/auth/login",
  USER_LOGOUT: "/api/auth/logout",
  CONNECT_GMAIL: "/api/gmail/connect",
  GMAIL_ACCOUNT: "/api/gmail/accounts",
  SEND_MAIL: "/api/gmail/send",
  GET_SENT_EMAILS: "/api/gmail/",
  DRAFTS: "/api/draft/",
  UPDATE_DRAFT: "/api/draft/:id",
  GET_FOLLOWUPS: "/api/followup/list",
  DELETE_DRAFT: "/api/draft/:id",
  DASHBOARD_KPI: "/api/gmail/dashboard-kpi",
  UPDATE_FOLLOWUP_STATUS: "/api/followup/:followUpId/status",
  SEND_FOLLOWUP: "/api/followup/send-followup",
  SEND_OTP: "/api/auth/send-otp",
  VERIFY_OTP: "/api/auth/verify-otp",
  AUTO_FOLLOWUPS: "/api/followup/auto",
  GENERATE_AI_REPLY: "/api/ai/generate-reply",
  GENERATE_AI_FOLLOWUPS: "/api/ai/generate-followups",
  SCHEDULE: "/api/schedule",
  PERSONALIZE_PREVIEW: "/api/personalize/preview",
  PERSONALIZE_VALIDATE: "/api/personalize/validate",
  PARSE_SHEET: "/api/personalize/parse-sheet",
  CONTACTS: "/api/contacts",
};
