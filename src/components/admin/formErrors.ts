export function formErrors(error: unknown): {
  message: string;
  fields: Record<string, string>;
} {
  const fallback = {
    message:
      "Salvarea nu a reușit. Modificările sunt păstrate. Încearcă din nou.",
    fields: {},
  };
  if (!error || typeof error !== "object" || !("data" in error))
    return fallback;
  const data = error.data as {
    error?: {
      code?: string;
      details?: { path: (string | number)[]; message: string }[];
    };
  };
  const fields: Record<string, string> = {};
  for (const detail of data?.error?.details ?? [])
    fields[String(detail.path[0])] = detail.message;
  const code = data?.error?.code;
  const message =
    code === "UNAUTHENTICATED_ERROR"
      ? "Sesiunea a expirat. Autentifică-te din nou."
      : code === "UNAUTHORIZED_ERROR"
      ? "Contul nu are acces la modificare."
      : code?.includes("NOT_FOUND")
      ? "Înregistrarea nu mai este disponibilă."
      : Object.keys(fields).length
      ? "Verifică datele marcate mai jos."
      : fallback.message;
  return { message, fields };
}
