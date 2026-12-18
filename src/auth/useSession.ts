import { useEffect, useSyncExternalStore } from "react";
import { getSession, subscribeSession, initializeSession } from "./session";
export function useSession() {
  const session = useSyncExternalStore(subscribeSession, getSession);
  useEffect(initializeSession, []);
  return session;
}
