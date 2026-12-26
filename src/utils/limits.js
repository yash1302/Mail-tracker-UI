// Longest values the inputs accept. The API models should enforce the same
// numbers (Mail-tracker-API: contact, draft and scheduled email models).
export const LIMITS = {
  name: 100, // contact first / last name
  company: 200,
  variableKey: 50,
  variableValue: 500,
  draftTitle: 200,
  subject: 998, // RFC 5322 line limit
};
