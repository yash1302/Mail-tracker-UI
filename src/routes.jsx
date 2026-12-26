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
import OAuthSuccess from "./utils/OAuthSuccess.jsx";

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
  {
    path: "/privacy",
    element: (
      <PublicRoute>
        <PrivacyPolicy />
      </PublicRoute>
    ),
  },
  {
    path: "/terms",
    element: (
      <PublicRoute>
        <TermsOfService />
      </PublicRoute>
    ),
  },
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

  // Dev-only prototype of the phone app shell (phone autopilot step A). The
  // DEV check drops it, and its lazy chunk, from production builds.
  ...(import.meta.env.DEV
    ? [
        {
          path: "/prototypes/app-shell",
          lazy: async () => {
            const { default: Prototype } = await import("./prototypes/app-shell/AppShellPrototype.jsx");
            return { element: <ProtectedRoute><Prototype /></ProtectedRoute> };
          },
          children: [
            { index: true, element: <Dashboard /> },
            { path: "dashboard", element: <Dashboard /> },
            { path: "send_mail", element: <SendEmails /> },
            { path: "drafts", element: <Drafts /> },
            { path: "followups", element: <Followups /> },
            { path: "contacts", element: <Contacts /> },
            { path: "settings", element: <Settings /> },
          ],
        },
      ]
    : []),
]);
