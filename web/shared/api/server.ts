import { cookies } from "next/headers";
import { ACCESS_COOKIE } from "./tokens";

const API = process.env.API_URL ?? "http://127.0.0.1:4000";

// what the API sends on 400/401/403/404: { message, errors? }
export class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: Record<string, string>) {
    super(message);
  }
}

// Server-only fetch to our Express API, with the access token from the httpOnly cookie
// (proxy.ts has already swapped an old one for a new one before the page or action runs).
// Pages (Server Components) and server actions use it; the browser never calls the API itself.
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method: init.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(503, "Can't reach the API. Is `npm run dev` running in server/?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message ?? "Something went wrong", data.errors);
  return data as T;
}

// same as api(), but null on 404, so the page can call notFound()
export async function apiOrNull<T>(path: string): Promise<T | null> {
  try {
    return await api<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
