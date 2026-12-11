import { API_URL } from "../services/session.ts";
export function safeURL(value: unknown) {
  try {
    const url = new URL(String(value), API_URL);
    return value && ["http:", "https:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}
