import type { Task, TaskInput, TaskPatch } from "./tasks";

export interface User {
  id: number;
  username: string;
}

export type ApiErrorKind = "network" | "unavailable" | "http";

export const BACKEND_UNAVAILABLE =
  "Flask sunucusuna ulaşılamadı. Bu sayfa, uygulamanın Flask arka ucu tarafından sunulduğunda çalışır. Önizlemede tüm özellikleri Demo sayfasında deneyebilirsiniz.";

export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  constructor(message: string, status: number, kind: ApiErrorKind) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.kind = kind;
  }
  get isUnavailable(): boolean {
    return this.kind !== "http";
  }
}

function defaultMessage(status: number): string {
  if (status === 401) return "Oturumunuz sona erdi. Lütfen yeniden giriş yapın.";
  if (status === 404) return "İstenen kayıt bulunamadı.";
  if (status >= 500) return "Sunucuda bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
  return "İstek tamamlanamadı.";
}

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const init: RequestInit = { method, credentials: "same-origin", headers };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiError(BACKEND_UNAVAILABLE, 0, "network");
  }
  if (res.status === 204) return undefined as T;
  const type = res.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) {
    // SPA fallback HTML or a proxy page: the Flask API is not behind this origin.
    throw new ApiError(BACKEND_UNAVAILABLE, res.status, "unavailable");
  }
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : defaultMessage(res.status);
    throw new ApiError(msg, res.status, "http");
  }
  if (data === null) throw new ApiError("Sunucudan geçerli bir yanıt alınamadı.", res.status, "http");
  return data as T;
}

export const api = {
  getSession: () => request<{ user: User | null }>("/api/session"),
  register: (username: string, password: string, password2: string) =>
    request<{ user: User }>("/api/auth/register", "POST", { username, password, password2 }),
  login: (username: string, password: string) =>
    request<{ user: User }>("/api/auth/login", "POST", { username, password }),
  logout: () => request<void>("/api/auth/logout", "POST", {}),
  listTasks: () => request<Task[]>("/api/tasks"),
  createTask: (input: TaskInput) => request<Task>("/api/tasks", "POST", input),
  updateTask: (id: number, patch: TaskPatch) => request<Task>(`/api/tasks/${id}`, "PATCH", patch),
  deleteTask: (id: number) => request<void>(`/api/tasks/${id}`, "DELETE"),
};

export function errorMessage(e: unknown): string {
  return e instanceof ApiError ? e.message : "Beklenmeyen bir hata oluştu.";
}
