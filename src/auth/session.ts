type SessionState = {
  status: "loading" | "authenticated" | "anonymous" | "error";
  userId?: string;
};
type Tokens = { accessToken: string; expiresIn: number; tokenType: string };
export type PasswordChallenge = {
  nextStep: "NEW_PASSWORD_REQUIRED";
  session: string;
  username: string;
};
export class AuthError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}
const baseUrl = import.meta.env.VITE_API_URL;
let state: SessionState = { status: "loading" };
let accessToken: string | undefined;
let generation = 0;
const listeners = new Set<() => void>();
let refreshing: Promise<boolean> | undefined;
let initialized = false;
function publish(next: SessionState) {
  state = next;
  listeners.forEach((listener) => listener());
}
export const getSession = () => state;
export const subscribeSession = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export const getAccessToken = () => accessToken;

async function request<T>(
  path: string,
  body?: unknown,
  token?: string
): Promise<T> {
  const response = await fetch(baseUrl + "/auth/" + path, {
    method: path === "me" ? "GET" : "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = response.status === 204 ? undefined : await response.json();
  if (!response.ok)
    throw new AuthError(
      result?.error?.message ?? "Autentificarea nu a reușit.",
      result?.error?.code ?? "AUTH_ERROR",
      response.status
    );
  return result as T;
}
async function accept(tokens: Tokens, version: number) {
  const result = await request<{ user: { id: string } }>(
    "me",
    undefined,
    tokens.accessToken
  );
  if (version !== generation) return false;
  accessToken = tokens.accessToken;
  publish({ status: "authenticated", userId: result.user.id });
  return true;
}
export function refreshSession(): Promise<boolean> {
  if (refreshing) return refreshing;
  const version = generation;
  refreshing = (async () => {
    try {
      return await accept(await request<Tokens>("refresh"), version);
    } catch (error) {
      if (version !== generation) return false;
      if (error instanceof AuthError && error.status === 401) {
        accessToken = undefined;
        publish({ status: "anonymous" });
        return false;
      }
      if (!accessToken) publish({ status: "error" });
      throw error;
    } finally {
      refreshing = undefined;
    }
  })();
  return refreshing;
}
export function initializeSession() {
  if (initialized) return;
  initialized = true;
  void refreshSession().catch(() => undefined);
}
export async function login(email: string, password: string) {
  const version = ++generation;
  const result = await request<Tokens | PasswordChallenge>("login", {
    email,
    password,
  });
  if ("nextStep" in result && result.nextStep === "NEW_PASSWORD_REQUIRED")
    return result;
  await accept(result as Tokens, version);
}
export async function completeNewPassword(
  challenge: PasswordChallenge,
  password: string,
  confirmPassword: string
) {
  const version = ++generation;
  await accept(
    await request<Tokens>("new-password", {
      username: challenge.username,
      session: challenge.session,
      password,
      confirmPassword,
    }),
    version
  );
}
export async function logout() {
  ++generation;
  // Wait for a pending refresh so it cannot re-create the cookie after logout.
  try {
    await refreshing;
  } catch {
    /* clear local state even if refresh failed */
  }
  try {
    await request("logout");
  } finally {
    accessToken = undefined;
    publish({ status: "anonymous" });
  }
}

export function forgotPassword(email: string) {
  return request<{ nextStep: "RESET_PASSWORD" }>("forgot-password", { email });
}
export async function resetPassword(
  email: string,
  code: string,
  password: string,
  confirmPassword: string
) {
  // Finish any ongoing refresh before the server clears this browser's session cookie.
  try {
    await refreshing;
  } catch {
    /* recovery can proceed without an active session */
  }
  await request("reset-password", { email, code, password, confirmPassword });
  ++generation;
  accessToken = undefined;
  publish({ status: "anonymous" });
}
