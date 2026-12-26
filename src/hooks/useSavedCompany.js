import { useEffect, useState } from "react";
import { getContactsApi } from "../utils/api.utils.js";

// email -> Promise<company | null>, shared by every row so each address is
// looked up once per page load.
const cache = new Map();

const lookup = (email) => {
  const key = email.toLowerCase();
  if (!cache.has(key)) {
    cache.set(
      key,
      getContactsApi({ search: email, page: 1, limit: 5 })
        .then((result) => {
          const match = (result?.data?.items || []).find(
            (c) => c.email?.toLowerCase() === key,
          );
          return match?.company?.trim() || null;
        })
        .catch(() => {
          cache.delete(key); // retry on the next mount
          return null;
        }),
    );
  }
  return cache.get(key);
};

// The company saved in Contacts for this address. Only looked up when
// `enabled` (hiring-tool addresses, whose domain says nothing about the employer).
export const useSavedCompany = (email, enabled) => {
  const [company, setCompany] = useState(null);

  useEffect(() => {
    if (!enabled || !email) return;
    let live = true;
    lookup(email).then((value) => live && setCompany(value));
    return () => {
      live = false;
    };
  }, [email, enabled]);

  return enabled ? company : null;
};
