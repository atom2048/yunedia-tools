/**
 * Shared client for the Phase 6 realtime server (`yunedia-tools-live`).
 *
 * The server only relays: WebRTC signaling for file / camera / location,
 * and chat messages for chat. File bytes, video and location updates flow
 * peer-to-peer over WebRTC and never pass through the server.
 *
 * See docs/PHASE6_SAFETY.md for the binding design and limits.
 */

export type RoomApp = "file" | "chat" | "camera" | "location";
export type RoomRole = "host" | "guest";

/** Server WebSocket close codes with a specific meaning. */
export const CLOSE = {
  EXPIRED: 4400,
  GONE: 4404,
  RATE_LIMIT: 4408,
  TOO_LARGE: 4409,
} as const;

/**
 * Base URL of the live server. Production pages call live.yunedia.com;
 * pages served from a workers.dev staging host call the staging Worker.
 */
export function liveBase(): string {
  if (
    typeof window !== "undefined" &&
    window.location.hostname.endsWith(".workers.dev")
  ) {
    return "https://yunedia-tools-live.quest-live.workers.dev";
  }
  return "https://live.yunedia.com";
}

export interface CreateRoomResult {
  code: string;
  /** Epoch milliseconds or an ISO 8601 string, as returned by the server. */
  expiresAt: number | string;
}

/** Create a room. TTL rules are enforced server-side as well. */
export async function createRoom(
  app: RoomApp,
  ttlMinutes: number,
): Promise<CreateRoomResult> {
  const res = await fetch(`${liveBase()}/api/rooms`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ app, ttlMinutes }),
  });
  if (!res.ok) {
    throw new Error(`Room creation failed (HTTP ${res.status})`);
  }
  return (await res.json()) as CreateRoomResult;
}

/** Normalize an expiresAt value (epoch ms, epoch s, or ISO string) to a Date. */
export function expiryDate(expiresAt: number | string): Date | null {
  if (typeof expiresAt === "number") {
    // Values below 1e12 are almost certainly epoch seconds, not ms.
    return new Date(expiresAt < 1e12 ? expiresAt * 1000 : expiresAt);
  }
  const t = Date.parse(expiresAt);
  return Number.isNaN(t) ? null : new Date(t);
}

export interface ChatMessageData {
  from: string;
  text: string;
  ts: number;
}

export type SignalData =
  | { kind: "offer"; sdp: RTCSessionDescriptionInit }
  | { kind: "answer"; sdp: RTCSessionDescriptionInit }
  | { kind: "ice"; candidate: RTCIceCandidateInit };

export type ServerMessage =
  | { type: "joined"; id: string; peers: string[]; hostPresent: boolean }
  | { type: "peer-joined"; id: string }
  | { type: "peer-left"; id: string }
  | { type: "history"; messages: ChatMessageData[] }
  | { type: "chat"; from: string; text: string; ts: number }
  | { type: "signal"; from: string; data: SignalData }
  | { type: "pong" }
  | { type: "error"; message: string };

export interface ConnectRoomOptions {
  code: string;
  role: RoomRole;
  name: string;
  onMessage: (msg: ServerMessage) => void;
  onOpen?: () => void;
  /** Called with the WebSocket close code (see CLOSE for known values). */
  onClose?: (code: number) => void;
}

/**
 * Open the room WebSocket and wire up message parsing plus a 30-second
 * keepalive ping (cleared automatically when the socket closes).
 */
export function connectRoom(opts: ConnectRoomOptions): WebSocket {
  const wsBase = liveBase().replace(/^https:/, "wss:").replace(/^http:/, "ws:");
  const url =
    `${wsBase}/ws/room/${encodeURIComponent(opts.code)}` +
    `?role=${opts.role}&name=${encodeURIComponent(opts.name)}`;
  const ws = new WebSocket(url);
  const ping = window.setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ type: "ping" }));
      } catch {
        // Socket is closing; the close handler clears the interval.
      }
    }
  }, 30000);
  ws.addEventListener("open", () => opts.onOpen?.());
  ws.addEventListener("message", (ev) => {
    try {
      const msg = JSON.parse(String(ev.data)) as ServerMessage;
      opts.onMessage(msg);
    } catch {
      // Malformed server messages are dropped.
    }
  });
  ws.addEventListener("close", (ev) => {
    window.clearInterval(ping);
    opts.onClose?.(ev.code);
  });
  return ws;
}

/** Connection state of a resilient room session. */
export type RoomConnState = "connecting" | "connected" | "reconnecting" | "closed";

export interface RoomSessionOptions {
  code: string;
  role: RoomRole;
  name: string;
  onMessage: (msg: ServerMessage) => void;
  /**
   * Called synchronously with every new socket — the initial one and each
   * replacement after a drop — before any message can arrive on it, so the
   * caller can (re)build socket-bound state such as a PeerManager.
   */
  onSocket?: (ws: WebSocket) => void;
  /** State transitions; `attempt` is the reconnect attempt in progress (0 when connected/closed initially). */
  onStateChange?: (state: RoomConnState, attempt: number) => void;
  /** A replacement socket opened after a drop. The "joined" message follows. */
  onReconnected?: () => void;
  /**
   * The session ended for good: a terminal close code (room expired or
   * gone, rate limited, oversized message), the known expiry passed, or
   * the reconnect attempts ran out. Receives the last close code
   * (CLOSE.EXPIRED when the known expiry ended the session).
   */
  onFinalClose?: (code: number) => void;
  /** Known room expiry (host side). Retries never run past this time. */
  expiresAt?: number | string | null;
  /** Reconnect attempts after the initial connection. Default 6. */
  maxAttempts?: number;
}

export interface RoomSession {
  /** The current socket; replaced on every reconnect. */
  readonly socket: WebSocket | null;
  readonly state: RoomConnState;
  /** Permanently close the session: no retries, no further callbacks. */
  close(): void;
}

const RECONNECT_BASE_MS = 1000;
const RECONNECT_MAX_MS = 15000;
const DEFAULT_MAX_ATTEMPTS = 6;

/**
 * Close codes after which retrying is pointless: the room is gone or
 * expired, or the server cut the connection as a policy decision
 * (rate limit / oversized message). A dropped socket whose room has been
 * deleted also fails its next upgrade with HTTP 404, which surfaces as a
 * plain network close — those retries are bounded by maxAttempts and, when
 * the expiry is known, stop at the expiry time instead.
 */
const TERMINAL_CLOSE_CODES: ReadonlySet<number> = new Set([
  CLOSE.EXPIRED,
  CLOSE.GONE,
  CLOSE.RATE_LIMIT,
  CLOSE.TOO_LARGE,
]);

/**
 * connectRoom with automatic reconnection. When the socket drops, it is
 * retried with exponential backoff (1s, 2s, 4s, 8s, then capped at 15s)
 * up to maxAttempts times. A successful open resets the attempt counter,
 * so a connection that stays up earns a fresh budget. The peer id changes
 * on every reconnect (the server assigns a new one), which the WebRTC
 * pattern absorbs naturally: peers see peer-left / peer-joined and the
 * guest re-offers.
 */
export function connectRoomWithReconnect(
  opts: RoomSessionOptions,
): RoomSession {
  const maxAttempts = opts.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const expiry =
    opts.expiresAt === undefined || opts.expiresAt === null
      ? null
      : expiryDate(opts.expiresAt);
  let current: WebSocket | null = null;
  let state: RoomConnState = "connecting";
  let attempt = 0;
  let dropped = false;
  let stopped = false;
  let timer: number | null = null;

  const setState = (next: RoomConnState) => {
    state = next;
    opts.onStateChange?.(next, attempt);
  };

  const finish = (code: number) => {
    if (stopped) return;
    stopped = true;
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    state = "closed";
    opts.onStateChange?.("closed", attempt);
    opts.onFinalClose?.(code);
  };

  const open = () => {
    const ws = connectRoom({
      code: opts.code,
      role: opts.role,
      name: opts.name,
      onMessage: opts.onMessage,
      onOpen: () => {
        if (stopped) return;
        const wasDrop = dropped;
        dropped = false;
        attempt = 0;
        setState("connected");
        if (wasDrop) opts.onReconnected?.();
      },
      onClose: (code) => {
        if (stopped) return;
        // Only a socket that had actually opened counts as a drop; a first
        // attempt that fails before opening is just a slow first connect.
        if (state === "connected") dropped = true;
        if (TERMINAL_CLOSE_CODES.has(code)) {
          finish(code);
          return;
        }
        if (expiry && Date.now() >= expiry.getTime()) {
          finish(CLOSE.EXPIRED);
          return;
        }
        if (attempt >= maxAttempts) {
          finish(code);
          return;
        }
        attempt += 1;
        setState("reconnecting");
        const delay = Math.min(
          RECONNECT_BASE_MS * 2 ** (attempt - 1),
          RECONNECT_MAX_MS,
        );
        // Do not schedule a retry that could only run after the room is
        // known to be gone; report the expiry instead.
        if (expiry && Date.now() + delay >= expiry.getTime()) {
          finish(CLOSE.EXPIRED);
          return;
        }
        timer = window.setTimeout(() => {
          timer = null;
          if (!stopped) open();
        }, delay);
      },
    });
    current = ws;
    opts.onSocket?.(ws);
  };

  open();

  return {
    get socket() {
      return current;
    },
    get state() {
      return state;
    },
    close() {
      if (stopped) return;
      stopped = true;
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      state = "closed";
      current?.close();
      current = null;
    },
  };
}

/** Relay a WebRTC signaling payload to one peer, or broadcast if `to` is omitted. */
export function sendSignal(ws: WebSocket, data: SignalData, to?: string): void {
  if (ws.readyState !== WebSocket.OPEN) return;
  const payload: { type: string; data: SignalData; to?: string } = {
    type: "signal",
    data,
  };
  if (to) payload.to = to;
  ws.send(JSON.stringify(payload));
}

/** Send a chat message (chat rooms only; the server relays and stores history). */
export function sendChatMessage(ws: WebSocket, text: string): void {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({ type: "chat", text }));
}

/** Share link for a room: the current page URL with ?code= attached. */
export function roomLink(code: string): string {
  if (typeof window === "undefined") return `?code=${code}`;
  const url = new URL(window.location.href);
  url.search = `?code=${encodeURIComponent(code)}`;
  url.hash = "";
  return url.toString();
}

/** Read and sanitize a room code from the current URL's ?code= parameter. */
export function codeFromUrl(): string {
  if (typeof window === "undefined") return "";
  const raw = new URLSearchParams(window.location.search).get("code") ?? "";
  return sanitizeCode(raw);
}

/**
 * Room codes are short capability strings issued in lowercase by the
 * server; keep only plausible characters and normalize case to lowercase
 * (codes are case-sensitive capability strings — uppercasing one would
 * address a different room).
 */
export function sanitizeCode(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 16);
}

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
];

export interface PeerManagerCallbacks {
  /** Guest side: fired for each data channel the guest created locally. */
  onDataChannel?: (peerId: string, channel: RTCDataChannel) => void;
  /** Host side: fired when a guest's data channel arrives. */
  onIncomingDataChannel?: (peerId: string, channel: RTCDataChannel) => void;
  onTrack?: (peerId: string, event: RTCTrackEvent) => void;
  onConnectionState?: (peerId: string, state: RTCPeerConnectionState) => void;
}

export interface PeerManagerOptions {
  /**
   * Runs for every new peer connection before negotiation starts, so the
   * app can add tracks (camera host) or recvonly transceivers (viewer).
   */
  configure?: (peerId: string, pc: RTCPeerConnection) => void;
  /** Guest only: data channel labels to create on each new connection. */
  dataChannels?: string[];
  callbacks?: PeerManagerCallbacks;
}

/**
 * Encapsulates the guest-offers / host-answers WebRTC pattern.
 *
 * Guests call `handlePeerJoined` for every peer they learn about (from the
 * "joined" peer list and later "peer-joined" events) and offer to each.
 * Hosts never offer; they answer offers delivered via `handleSignal`.
 * Guest-to-guest offers can collide (both sides offering at once); the
 * peer with the lexicographically smaller id is "polite" and rolls back
 * its own offer to answer, which makes the pair converge.
 */
export class PeerManager {
  private ws: WebSocket;
  private role: RoomRole;
  private options: PeerManagerOptions;
  private peers = new Map<string, RTCPeerConnection>();
  private pendingIce = new Map<string, RTCIceCandidateInit[]>();
  private selfId = "";

  constructor(ws: WebSocket, role: RoomRole, options: PeerManagerOptions = {}) {
    this.ws = ws;
    this.role = role;
    this.options = options;
  }

  /** Must be called with the id from the "joined" message before offering. */
  setSelfId(id: string): void {
    this.selfId = id;
  }

  getConnection(peerId: string): RTCPeerConnection | undefined {
    return this.peers.get(peerId);
  }

  peerIds(): string[] {
    return [...this.peers.keys()];
  }

  private createConnection(peerId: string): RTCPeerConnection {
    const existing = this.peers.get(peerId);
    if (existing) return existing;
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    this.peers.set(peerId, pc);
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendSignal(
          this.ws,
          { kind: "ice", candidate: ev.candidate.toJSON() },
          peerId,
        );
      }
    };
    pc.ondatachannel = (ev) => {
      this.options.callbacks?.onIncomingDataChannel?.(peerId, ev.channel);
    };
    pc.ontrack = (ev) => {
      this.options.callbacks?.onTrack?.(peerId, ev);
    };
    pc.onconnectionstatechange = () => {
      this.options.callbacks?.onConnectionState?.(peerId, pc.connectionState);
      if (pc.connectionState === "failed" || pc.connectionState === "closed") {
        if (this.peers.get(peerId) === pc) this.peers.delete(peerId);
      }
    };
    this.options.configure?.(peerId, pc);
    return pc;
  }

  private async flushIce(peerId: string, pc: RTCPeerConnection): Promise<void> {
    const queued = this.pendingIce.get(peerId) ?? [];
    this.pendingIce.delete(peerId);
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(candidate);
      } catch {
        // A stale candidate for a renegotiated session is harmless to drop.
      }
    }
  }

  /** Guest side: connect to a newly discovered peer and send the offer. */
  async handlePeerJoined(peerId: string): Promise<void> {
    if (this.role !== "guest") return;
    if (this.peers.has(peerId)) return;
    const pc = this.createConnection(peerId);
    for (const label of this.options.dataChannels ?? []) {
      const channel = pc.createDataChannel(label);
      this.options.callbacks?.onDataChannel?.(peerId, channel);
    }
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      if (pc.localDescription) {
        sendSignal(
          this.ws,
          { kind: "offer", sdp: pc.localDescription.toJSON() },
          peerId,
        );
      }
    } catch {
      // Negotiation errors surface through onConnectionState.
    }
  }

  /** Feed every incoming "signal" message here. */
  async handleSignal(from: string, data: SignalData): Promise<void> {
    if (data.kind === "ice") {
      const pc = this.peers.get(from);
      if (pc && pc.remoteDescription) {
        try {
          await pc.addIceCandidate(data.candidate);
        } catch {
          // Drop unusable candidates.
        }
      } else {
        const queue = this.pendingIce.get(from) ?? [];
        queue.push(data.candidate);
        this.pendingIce.set(from, queue);
      }
      return;
    }
    if (data.kind === "offer") {
      const pc = this.createConnection(from);
      try {
        if (pc.signalingState !== "stable") {
          // Glare: both sides offered. The polite side (smaller id) rolls
          // back and answers; the impolite side ignores this offer and
          // waits for the answer to its own.
          const polite = this.selfId !== "" && this.selfId < from;
          if (!polite) return;
          await pc.setLocalDescription({ type: "rollback" });
        }
        await pc.setRemoteDescription(data.sdp);
        await this.flushIce(from, pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        if (pc.localDescription) {
          sendSignal(
            this.ws,
            { kind: "answer", sdp: pc.localDescription.toJSON() },
            from,
          );
        }
      } catch {
        // Negotiation errors surface through onConnectionState.
      }
      return;
    }
    if (data.kind === "answer") {
      const pc = this.peers.get(from);
      if (!pc) return;
      try {
        if (pc.signalingState === "have-local-offer") {
          await pc.setRemoteDescription(data.sdp);
          await this.flushIce(from, pc);
        }
      } catch {
        // Ignore answers that no longer match the session state.
      }
    }
  }

  /** Close and forget the connection to a peer that left the room. */
  handlePeerLeft(peerId: string): void {
    const pc = this.peers.get(peerId);
    if (pc) {
      pc.close();
      this.peers.delete(peerId);
    }
    this.pendingIce.delete(peerId);
  }

  /** Close every peer connection (room exit / component unmount). */
  closeAll(): void {
    for (const pc of this.peers.values()) pc.close();
    this.peers.clear();
    this.pendingIce.clear();
  }
}
