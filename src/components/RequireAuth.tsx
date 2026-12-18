import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useSession } from "../auth/useSession";
import { refreshSession } from "../auth/session";
export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const session = useSession();
  const location = useLocation();
  if (session.status === "loading")
    return (
      <p role="status" className="p-8">
        Se verifică sesiunea…
      </p>
    );
  if (session.status === "error")
    return (
      <div className="p-8" role="alert">
        Sesiunea nu a putut fi verificată.{" "}
        <button onClick={() => void refreshSession().catch(() => undefined)}>
          Reîncearcă
        </button>
      </div>
    );
  if (session.status === "anonymous")
    return (
      <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
    );
  return children;
};
