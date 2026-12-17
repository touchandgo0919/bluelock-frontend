import { useCallback, useEffect, useState } from "react";
import type {
  Config,
  EventLog,
  SimActionPayload,
  StatusSnapshot,
} from "../types/bluelock";

const STORAGE_KEY = "bluelock_agent_url";
const DEFAULT_LOCAL_AGENT = "http://127.0.0.1:17890";

export function isRemoteHosted(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host !== "127.0.0.1" && host !== "localhost";
}

export function getAgentBaseUrl(): string {
  if (typeof window === "undefined") return "";
  if (!isRemoteHosted()) {
    return "";
  }
  const saved = window.localStorage.getItem(STORAGE_KEY)?.trim();
  return (saved || DEFAULT_LOCAL_AGENT).replace(/\/+$/, "");
}

export function setAgentBaseUrl(url: string): string {
  const cleaned = (url.trim() || DEFAULT_LOCAL_AGENT).replace(/\/+$/, "");
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, cleaned);
  }
  return cleaned;
}

function apiUrl(path: string): string {
  const base = getAgentBaseUrl();
  return `${base}${path}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    mode: isRemoteHosted() ? "cors" : "same-origin",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data as T;
}

export const api = {
  getStatus: () => request<StatusSnapshot>("/api/status"),
  startScan: (timeoutSec = 15) =>
    request<StatusSnapshot>("/api/scan/start", {
      method: "POST",
      body: JSON.stringify({ timeoutSec }),
    }),
  stopScan: () => request<StatusSnapshot>("/api/scan/stop", { method: "POST" }),
  pairDevice: (deviceId: string, name: string, address: string) =>
    request<StatusSnapshot>("/api/devices/pair", {
      method: "POST",
      body: JSON.stringify({ deviceId, name, address }),
    }),
  selectDevice: (deviceId: string) =>
    request<StatusSnapshot>("/api/devices/select", {
      method: "POST",
      body: JSON.stringify({ deviceId }),
    }),
  removeDevice: (deviceId: string) =>
    request<StatusSnapshot>(`/api/devices/${encodeURIComponent(deviceId)}`, {
      method: "DELETE",
    }),
  pause: (durationMinutes: number) =>
    request<StatusSnapshot>("/api/monitor/pause", {
      method: "POST",
      body: JSON.stringify({ durationMinutes }),
    }),
  resume: () => request<StatusSnapshot>("/api/monitor/resume", { method: "POST" }),
  cancelGrace: () =>
    request<{ cancelled: boolean; snapshot: StatusSnapshot }>(
      "/api/monitor/cancel-grace",
      { method: "POST" }
    ),
  lockNow: () => request<StatusSnapshot>("/api/lock/now", { method: "POST" }),
  updateConfig: (cfg: Config) =>
    request<Config>("/api/config", {
      method: "PUT",
      body: JSON.stringify(cfg),
    }),
  listEvents: (limit = 100) =>
    request<{ events: EventLog[] }>(`/api/events?limit=${limit}`),
  clearEvents: () => request<{ cleared: boolean }>("/api/events", { method: "DELETE" }),
  simAction: (payload: SimActionPayload) =>
    request<StatusSnapshot>("/api/sim/action", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export function useBlueLock() {
  const [snapshot, setSnapshot] = useState<StatusSnapshot | null>(null);
  const [events, setEvents] = useState<EventLog[]>([]);
  const [connected, setConnected] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reconnectSeq, setReconnectSeq] = useState(0);

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const [snap, evRes] = await Promise.all([api.getStatus(), api.listEvents(100)]);
      setSnapshot(snap);
      setEvents(evRes.events ?? []);
      setConnected(true);
      setError(null);
    } catch (err) {
      setConnected(false);
      setError(err instanceof Error ? err.message : "未检测到本机 BlueLock 菜单栏代理");
    } finally {
      setChecking(false);
    }
  }, []);

  const reconnect = useCallback(() => {
    setReconnectSeq((n) => n + 1);
  }, []);

  useEffect(() => {
    let closed = false;
    let source: EventSource | null = null;
    let retryTimer: number | null = null;

    void refresh();

    const connectSSE = () => {
      if (closed) return;
      source = new EventSource(apiUrl("/api/events/stream"));
      source.onopen = () => {
        setConnected(true);
        setError(null);
        setChecking(false);
      };
      source.addEventListener("snapshot", (ev) => {
        try {
          const parsed = JSON.parse((ev as MessageEvent).data) as StatusSnapshot;
          setSnapshot(parsed);
          setConnected(true);
        } catch {
          // ignore malformed frames
        }
      });
      source.addEventListener("log", (ev) => {
        try {
          const logItem = JSON.parse((ev as MessageEvent).data) as EventLog;
          setEvents((prev) => [logItem, ...prev].slice(0, 200));
        } catch {
          // ignore
        }
      });
      source.onerror = () => {
        setConnected(false);
        source?.close();
        if (!closed) {
          retryTimer = window.setTimeout(connectSSE, 2500);
        }
      };
    };

    connectSSE();
    return () => {
      closed = true;
      source?.close();
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [refresh, reconnectSeq]);

  return {
    snapshot,
    events,
    connected,
    checking,
    error,
    setError,
    setEvents,
    refresh,
    reconnect,
  };
}
