import type { ManagerOptions, SocketOptions } from "socket.io-client";
import { io } from "socket.io-client";

import { API_URL, sessionStore } from "./session.ts";

export interface SportsPayload {
  sport: string;
  league: string;
  date?: string;
  week?: string | number;
  season?: string | number;
  seasonType?: string;
  seasontype?: string;
  conferenceId?: string | number;
  gameId?: string | number;
}

export interface SportsSubscription {
  kind: "scoreboard" | "game";
  payload: SportsPayload;
}

export interface SportsEnvelope {
  subscriptionKey: string;
  league: string;
  gameId?: string | number;
  payload: unknown;
}

export type UpdateListener = (data: unknown, envelope: SportsEnvelope) => void;

interface SubscriptionRecord extends SportsSubscription {
  key: string;
  serverKey: string | null;
  listeners: Set<UpdateListener>;
}

export interface SubscriptionAck {
  ok: boolean;
  subscriptionKey: string;
}

export interface SportsSocket {
  readonly connected: boolean;
  on(name: "connect", listener: () => void): void;
  on(
    name: `sports:${SportsSubscription["kind"]}:update`,
    listener: (data: SportsEnvelope) => void,
  ): void;
  emit(
    name: `sports:${SportsSubscription["kind"]}:subscribe`,
    payload: SportsPayload,
    ack: (response?: SubscriptionAck) => void,
  ): void;
  emit(
    name: `sports:${SportsSubscription["kind"]}:unsubscribe`,
    payload: SportsPayload,
  ): void;
  connect(): void;
  disconnect(): void;
}

export type SportsSocketOptions = Partial<
  ManagerOptions & Omit<SocketOptions, "auth">
> & {
  auth: (callback: (auth: { token?: string }) => void) => void;
};

interface SportsClientOptions {
  apiUrl: string;
  createSocket?: (url: string, options: SportsSocketOptions) => SportsSocket;
  getSession?: () => { accessToken: string } | null;
  visibility?: {
    readonly visibilityState: DocumentVisibilityState;
    addEventListener(type: "visibilitychange", listener: () => void): void;
    removeEventListener(type: "visibilitychange", listener: () => void): void;
  };
}

const stableKey = (kind: SportsSubscription["kind"], payload: SportsPayload) =>
  JSON.stringify([
    kind,
    Object.fromEntries(
      Object.entries(payload)
        .filter(([, value]) => value != null)
        .sort(([a], [b]) => a.localeCompare(b)),
    ),
  ]);

/** One connection shared by scoreboards and game screens. The backend sends normalized snapshots. */
export function createSportsLiveClient({
  apiUrl,
  createSocket = io,
  getSession = () => null,
  visibility = globalThis.document,
}: SportsClientOptions) {
  const records = new Map<string, SubscriptionRecord>();
  let socket: SportsSocket | null = null;
  let listening = false;
  const visible = () => !visibility || visibility.visibilityState !== "hidden";

  function join(record: SubscriptionRecord) {
    if (!socket?.connected || !visible()) return;
    socket.emit(
      `sports:${record.kind}:subscribe`,
      record.payload,
      (response) => {
        if (records.get(record.key) === record && response?.ok)
          record.serverKey = response.subscriptionKey;
      },
    );
  }
  function receive(envelope: SportsEnvelope) {
    if (!visible()) return;
    for (const record of records.values()) {
      if (record.serverKey !== envelope?.subscriptionKey) continue;
      record.listeners.forEach((listener) =>
        listener(envelope.payload, envelope),
      );
    }
  }
  function visibilityChanged() {
    if (!socket) return;
    if (visible() && records.size) socket.connect();
    else socket.disconnect();
  }
  function ensureSocket() {
    if (!socket) {
      socket = createSocket(`${new URL(apiUrl).origin}/sports-live`, {
        autoConnect: false,
        transports: ["websocket", "polling"],
        reconnection: true,
        tryAllTransports: true,
        auth: (callback: (auth: { token?: string }) => void) => {
          const token = getSession()?.accessToken;
          callback(token ? { token } : {});
        },
      });
      socket.on("connect", () => records.forEach(join));
      socket.on("sports:scoreboard:update", receive);
      socket.on("sports:game:update", receive);
    }
    if (!listening) {
      visibility?.addEventListener("visibilitychange", visibilityChanged);
      listening = true;
    }
    return socket;
  }
  return {
    subscribe({
      kind,
      payload,
      onUpdate,
    }: SportsSubscription & { onUpdate: UpdateListener }) {
      const key = stableKey(kind, payload);
      let record = records.get(key);
      const joining = !record;
      if (!record) {
        record = { key, kind, payload, serverKey: null, listeners: new Set() };
        records.set(key, record);
      }
      const connection = ensureSocket();
      if (joining && connection.connected) join(record);
      record.listeners.add(onUpdate);
      if (visible() && !connection.connected) connection.connect();
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        record.listeners.delete(onUpdate);
        if (record.listeners.size) return;
        records.delete(key);
        if (connection.connected)
          connection.emit(`sports:${kind}:unsubscribe`, payload);
        if (!records.size) {
          connection.disconnect();
          visibility?.removeEventListener(
            "visibilitychange",
            visibilityChanged,
          );
          listening = false;
        }
      };
    },
  };
}

export const sportsLiveClient = createSportsLiveClient({
  apiUrl: API_URL,
  getSession: sessionStore.getSnapshot,
});
