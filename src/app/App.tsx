import { PasswordRecovery } from "../pages/PasswordRecovery";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Layout } from "../components/Layout";
import { AboutCampaign } from "../pages/AboutCampaign";
import { Login } from "../pages/Login";
import { Homepage } from "../pages/Homepage";
import { AdminPanel } from "../pages/AdminPanel";
import { RequireAuth } from "../components/RequireAuth";
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Homepage /> },
      { path: "/despre-campanie", element: <AboutCampaign /> },
      { path: "/login", element: <Navigate to="/admin/login" replace /> },
      { path: "/admin/login", element: <Login /> },
      {
        path: "/admin/forgot-password",
        element: <PasswordRecovery key="forgot" mode="forgot" />,
      },
      {
        path: "/admin/reset-password",
        element: <PasswordRecovery key="reset" mode="reset" />,
      },
      {
        path: "/admin-panel",
        element: (
          <RequireAuth>
            <AdminPanel />
          </RequireAuth>
        ),
      },
      { path: "/:countySlug", element: <Homepage /> },
    ],
  },
]);
