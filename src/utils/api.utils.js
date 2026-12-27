import { apiConfig } from "./api.config.js";
import axiosclient from "./axios-client.js";
const {
  USER_SINGUP,
  USER_LOGIN,
  GMAIL_ACCOUNT,
  SEND_MAIL,
  GET_SENT_EMAILS,
  DRAFTS,
  GET_FOLLOWUPS,
  DELETE_DRAFT,
  SEND_FOLLOWUP,
  SEND_OTP,
  VERIFY_OTP,
} = apiConfig;

export const signupUser = async (userData) => {
  try {
    const response = await axiosclient.post(USER_SINGUP, userData);
    return response.data;
  } catch (error) {
    throw error.response.data.message;
  }
};

export const loginUser = async (userData) => {
  try {
    const response = await axiosclient.post(USER_LOGIN, userData);
    return response.data;
  } catch (error) {
    throw error.response.data.message;
  }
};
export const getGmailAccounts = async () => {
  try {
    const response = await axiosclient.get(GMAIL_ACCOUNT);
    return response.data;
  } catch (error) {
    throw error.response.data.message;
  }
};

export const deleteGmailAccount = async (gmailAccountId) => {
  try {
    const response = await axiosclient.delete(GMAIL_ACCOUNT, {
      data: { gmailAccountId },
    });
    return response.data;
  } catch (error) {
    throw error.response.data.message;
  }
};

export const toApiError = (error, fallback) => {
  const apiError = new Error(error?.response?.data?.message || fallback);
  apiError.status = error?.response?.status;
  apiError.details = error?.response?.data?.details;
  return apiError;
};

export const sendEmail = async (emailData) => {
  try {
    const response = await axiosclient.post(SEND_MAIL, emailData);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to send email");
  }
};

export const getSentEmails = async (gmailAccountId, userId) => {
  try {
    const response = await axiosclient.get(GET_SENT_EMAILS, {
      params: {
        gmailAccountId: gmailAccountId,
        userId: userId,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response.data.message;
  }
};

export const createDraftApi = async (formData) => {
  try {
    const response = await axiosclient.post(DRAFTS, formData, {
      headers: {
        "Content-Type": "application/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw error.response.data.message;
  }
};

export const getDraftsApi = async ({ userId, gmailAccountId }) => {
  try {
    const response = await axiosclient.get(DRAFTS, {
      params: {
        userId,
        gmailAccountId,
      },
    });

    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to fetch drafts";
  }
};

export const updateDraftApi = async (draftId, formData) => {
  try {
    const response = await axiosclient.put(DRAFTS, formData, {
      params: { id: draftId },
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to update draft";
  }
};

export const getFollowUpsApi = async (userId, gmailAccountId) => {
  try {
    const response = await axiosclient.get(GET_FOLLOWUPS, {
      params: { userId, gmailAccountId },
    });
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to fetch follow-ups";
  }
};

export const deleteDraftApi = async (draftId) => {
  try {
    const response = await axiosclient.delete(DELETE_DRAFT, {
      params: { id: draftId },
    });
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to delete draft";
  }
};

export const getDashboardKPI = async (userId, gmailAccountId, analyticsFilter) => {
  try {
    const response = await axiosclient.get(apiConfig.DASHBOARD_KPI, {
      params: { userId, gmailAccountId, filter: analyticsFilter },
    });
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to fetch dashboard KPI";
  }
};

export const updateFollowUpStatusApi = async (followUpId, action) => {
  try {
    const response = await axiosclient.patch(
      `/api/followup/${followUpId}/status`,
      { action },
    );
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to update follow-up status";
  }
};

// Completes the follow-up and marks its thread as replied. Never sends an email.
export const markFollowUpRepliedApi = async (followUpId) => {
  const result = await updateFollowUpStatusApi(followUpId, "replied");
  const outcome = result?.data;

  // A backend without the "replied" action answers 200 and changes nothing.
  if (
    outcome?.success === false ||
    (outcome?.status && outcome.status !== "Completed")
  ) {
    throw outcome.message || "The thread was not marked as replied";
  }
  return result;
};

export const sendFollowupApi = async (emailData) => {
  try {
    const response = await axiosclient.post(SEND_FOLLOWUP, emailData, {
      headers: {
        "Content-Type": "application/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to send follow-up";
  }
};

export const sendOTPApi = async (email) => {
  try {
    const response = await axiosclient.post(SEND_OTP, { email });
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to send OTP";
  }
};

export const verifyOTPApi = async (email, otp) => {
  try {
    const response = await axiosclient.post(VERIFY_OTP, { email, otp });
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to verify OTP";
  }
};

export const generateAIReplyApi = async (emailData) => {
  try {
    const response = await axiosclient.post(
      apiConfig.GENERATE_AI_REPLY,
      emailData,
    );
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to generate AI reply";
  }
};

// Follow-ups Mail Tracker sends by itself. `followUps` is { steps, remindBefore, timezone }.
export const getAutoFollowUpsApi = async (params) => {
  try {
    const response = await axiosclient.get(apiConfig.AUTO_FOLLOWUPS, { params });
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to load automatic follow-ups");
  }
};

export const saveAutoFollowUpApi = async (followUpId, followUps) => {
  try {
    const response = await axiosclient.put(`/api/followup/${followUpId}/auto`, followUps);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to save the automatic follow-ups");
  }
};

export const stopAutoFollowUpApi = async (followUpId) => {
  try {
    const response = await axiosclient.delete(`/api/followup/${followUpId}/auto`);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to stop the automatic follow-ups");
  }
};

// Drafts only, for the user to review: { subject, body } for a new email,
// { threadId } for one already sent.
export const generateAIFollowUpsApi = async (payload) => {
  try {
    const response = await axiosclient.post(apiConfig.GENERATE_AI_FOLLOWUPS, payload);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to write the follow-ups");
  }
};

export const scheduleEmailApi = async (formData) => {
  try {
    const response = await axiosclient.post(apiConfig.SCHEDULE, formData);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to schedule email");
  }
};

export const getScheduledEmailsApi = async (params) => {
  try {
    const response = await axiosclient.get(apiConfig.SCHEDULE, { params });
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to fetch scheduled emails";
  }
};

export const updateScheduledEmailApi = async (scheduledEmailId, formData) => {
  try {
    const response = await axiosclient.put(
      `${apiConfig.SCHEDULE}/${scheduledEmailId}`,
      formData,
    );
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to update scheduled email");
  }
};

export const cancelScheduledEmailApi = async (scheduledEmailId) => {
  try {
    const response = await axiosclient.patch(
      `${apiConfig.SCHEDULE}/${scheduledEmailId}/cancel`,
    );
    return response.data;
  } catch (error) {
    throw error?.response?.data?.message || "Failed to cancel scheduled email";
  }
};

export const validatePersonalizationApi = async (payload) => {
  try {
    const response = await axiosclient.post(apiConfig.PERSONALIZE_VALIDATE, payload);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to check personalization");
  }
};

export const previewPersonalizationApi = async (payload) => {
  try {
    const response = await axiosclient.post(apiConfig.PERSONALIZE_PREVIEW, payload);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to load preview");
  }
};

export const parseSheetApi = async ({ file, emailColumn, subject, body }) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    emailColumn && formData.append("emailColumn", emailColumn);
    subject && formData.append("subject", subject);
    body && formData.append("body", body);
    const response = await axiosclient.post(apiConfig.PARSE_SHEET, formData);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to read the sheet");
  }
};

export const getContactsApi = async (params) => {
  try {
    const response = await axiosclient.get(apiConfig.CONTACTS, { params });
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to fetch contacts");
  }
};

export const createContactApi = async (contact) => {
  try {
    const response = await axiosclient.post(apiConfig.CONTACTS, contact);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to create contact");
  }
};

export const updateContactApi = async (contactId, contact) => {
  try {
    const response = await axiosclient.put(`${apiConfig.CONTACTS}/${contactId}`, contact);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to update contact");
  }
};

export const deleteContactApi = async (contactId) => {
  try {
    const response = await axiosclient.delete(`${apiConfig.CONTACTS}/${contactId}`);
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to delete contact");
  }
};

export const bulkUpsertContactsApi = async (contacts) => {
  try {
    const response = await axiosclient.post(`${apiConfig.CONTACTS}/bulk`, { contacts });
    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to import contacts");
  }
};
