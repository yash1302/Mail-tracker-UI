// True on a phone-width screen or in the home-screen app (standalone display, which a
// phone in landscape or a tablet can be at any width). Behaviour that only the app needs
// checks this, so desktop browser tabs keep working exactly as before.
export const APP_LIKE = "(max-width: 767.98px), (display-mode: standalone)";

export const isAppLike = () => window.matchMedia(APP_LIKE).matches;
