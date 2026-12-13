/**
 * WebSocket tracking stub.
 *
 * The event names and payload shapes are owned by the backend contract and are
 * NOT confirmed yet, so this module deliberately does not invent them: it opens
 * a socket to EXPO_PUBLIC_WS_URL, forwards raw parsed messages, and reports
 * `unavailable` when no URL is configured. The live tracking screen stays
 * behind this interface, so filling in the real event names later changes only
 * this file.
 */
export type TrackingConnectionStatus = 'idle' | 'connecting' | 'open' | 'closed' | 'unavailable';

export type TrackingMessage = {
  /** Raw event name as sent by the server; unknown until the contract lands. */
  event: string;
  payload: unknown;
};

export type TrackingHandle = {
  status: () => TrackingConnectionStatus;
  close: () => void;
};

const WS_BASE = (process.env.EXPO_PUBLIC_WS_URL ?? '').replace(/\/$/, '');

export function isTrackingConfigured(): boolean {
  return WS_BASE.length > 0;
}

export function subscribeToOrder(
  orderId: string,
  token: string | null,
  onMessage: (message: TrackingMessage) => void,
  onStatus: (status: TrackingConnectionStatus) => void = () => undefined,
): TrackingHandle {
  if (!isTrackingConfigured()) {
    onStatus('unavailable');
    return { status: () => 'unavailable', close: () => undefined };
  }

  let status: TrackingConnectionStatus = 'connecting';
  onStatus(status);

  // TODO(backend): confirm the path and auth handshake with the API contract.
  const socket = new WebSocket(`${WS_BASE}/orders/${orderId}/track`);

  socket.onopen = () => {
    status = 'open';
    onStatus(status);
    if (token) socket.send(JSON.stringify({ type: 'auth', token }));
  };

  socket.onmessage = (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as { event?: string; type?: string; payload?: unknown };
      const name = parsed.event ?? parsed.type;
      if (!name) return;
      onMessage({ event: name, payload: parsed.payload ?? parsed });
    } catch {
      // ignore malformed frames; the next update will arrive
    }
  };

  socket.onerror = () => {
    status = 'closed';
    onStatus(status);
  };

  socket.onclose = () => {
    status = 'closed';
    onStatus(status);
  };

  return {
    status: () => status,
    close: () => {
      status = 'closed';
      onStatus(status);
      socket.close();
    },
  };
}
