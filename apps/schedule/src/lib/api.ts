/**
 * Client for the Yunedia Tools live API (Phase 6, schedule).
 *
 * The API is served by the `yunedia-tools-live` Worker. In production it
 * lives on https://live.yunedia.com; when this app itself is served from a
 * workers.dev staging host, the staging Worker is used instead.
 */

const PRODUCTION_API = "https://live.yunedia.com";
const STAGING_API = "https://yunedia-tools-live.quest-live.workers.dev";

export function apiBase(): string {
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".workers.dev")) {
    return STAGING_API;
  }
  return PRODUCTION_API;
}

/** Error carrying the HTTP status so islands can pick a localized message. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface ScheduleResponse {
  name: string;
  /** Per-slot marks keyed by slot index as a string: 2 = yes, 1 = maybe, 0 = no. A missing index means unanswered. */
  marks: Record<string, number>;
}

export interface ScheduleEvent {
  title: string;
  organizerName?: string | null;
  /** Candidate slots as ISO 8601 strings. */
  slots: string[];
  responses: ScheduleResponse[];
  createdAt: string;
  expiresAt: string;
}

export interface CreateEventInput {
  title: string;
  slots: string[];
  organizerName?: string;
}

export interface CreateEventResult {
  id: string;
  expiresAt: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${apiBase()}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, "Network request failed");
  }
  if (!res.ok) {
    throw new ApiError(res.status, `Request failed with status ${res.status}`);
  }
  return (await res.json()) as T;
}

export function createEvent(input: CreateEventInput): Promise<CreateEventResult> {
  return request<CreateEventResult>("/api/schedule", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchEvent(id: string): Promise<ScheduleEvent> {
  return request<ScheduleEvent>(`/api/schedule/${encodeURIComponent(id)}`);
}

export function respondToEvent(
  id: string,
  name: string,
  marks: Record<string, number>,
): Promise<{ ok: true }> {
  return request<{ ok: true }>(`/api/schedule/${encodeURIComponent(id)}/respond`, {
    method: "POST",
    body: JSON.stringify({ name, marks }),
  });
}
