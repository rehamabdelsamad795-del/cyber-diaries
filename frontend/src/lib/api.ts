export async function getCsrfToken(): Promise<string> {
  const response = await fetch("/api/security/csrf", { credentials: "same-origin", cache: "no-store" });
  if (!response.ok) throw new Error("Could not initialize secure form. Refresh and try again.");
  const data = await response.json();
  return data.requestToken as string;
}

export async function apiRequest<T>(path: string, body?: unknown, csrfToken?: string): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: body === undefined ? "GET" : "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(csrfToken ? { "X-CSRF-TOKEN": csrfToken } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "The request could not be completed.");
  return data as T;
}
