import { createBrowserRouter } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Drafts from "./pages/Drafts.jsx";
import SendEmails from "./pages/SendEmails.jsx";
import Followups from "./pages/Followups.jsx";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import Settings from "./pages/Settings.jsx";
import Contacts from "./pages/Contacts.jsx";
import HomeRedirect from "./utils/HomeRedirect.jsx";
import PublicRoute from "./utils/PublicRoute.jsx";
import ProtectedRoute from "./utils/ProtectedRoute.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicyPage.jsx";
import TermsOfService from "./pages/TermsOfServicePage.jsx";
import Support from "./pages/SupportPage.jsx";
import OAuthSuccess from "./utils/OAuthSuccess.jsx";
import { isAppLike } from "./utils/appLike.js";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomeRedirect />,
  },
  {
    path: "/landing",
    element: (
      <PublicRoute>
        <LandingPage />
      </PublicRoute>
    ),
  },

  // 🔓 Public
  {
    path: "/login",
    element: (
      <PublicRoute>
        <Login />
      </PublicRoute>
    ),
  },
  {
    path: "/signup",
    element: (
      <PublicRoute>
        <Signup />
      </PublicRoute>
    ),
  },
  // Not in PublicRoute: the Marketplace links here, so these must also open when signed in.
  { path: "/privacy", element: <PrivacyPolicy /> },
  { path: "/terms", element: <TermsOfService /> },
  { path: "/support", element: <Support /> },
  {
    path: "/oauth-success",
    element: <OAuthSuccess />,
  },

  // 🔒 Protected
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/", element: <Dashboard /> },
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/drafts", element: <Drafts /> },
      { path: "/send_mail", element: <SendEmails /> },
      { path: "/followups", element: <Followups /> },
      { path: "/contacts", element: <Contacts /> },
      { path: "/settings", element: <Settings /> },
    ],
  },
  // Phones and the home-screen app: unknown links (an old bookmark, a mistyped deep
  // link) go home, since without an address bar an error page would be a dead end.
  // Desktop keeps React Router's error page, as before.
  ...(isAppLike() ? [{ path: "*", element: <HomeRedirect /> }] : []),
]);
