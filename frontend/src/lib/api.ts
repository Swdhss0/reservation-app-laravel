export type User = { id: number; name: string; is_admin?: boolean };
export type Resource = { id: number; name: string; type: "room" | "equipment"; is_active: boolean };
export type Reservation = {
  id: number;
  title: string;
  resource_id: number;
  starts_at: string;
  ends_at: string;
  user: User;
  resource: Resource;
};

const xsrfToken = () => decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? "");

export async function api<T = void>(path: string, method = "GET", body?: object): Promise<T> {
  if (method !== "GET") await fetch("/sanctum/csrf-cookie");

  const res = await fetch(`/api${path}`, {
    method,
    headers: { Accept: "application/json", "Content-Type": "application/json", "X-XSRF-TOKEN": xsrfToken() },
    body: body && JSON.stringify(body),
  });

  if (res.status === 401 && !["/login", "/register"].includes(location.pathname)) {
    location.href = "/login";
  }
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? "通信に失敗しました。");

  return res.status === 204 ? (undefined as T) : res.json();
}

export const time = (value: string) => new Date(value).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
