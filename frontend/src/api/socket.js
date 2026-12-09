import { Client } from "@stomp/stompjs";
import { getToken } from "./session";

// Production: set VITE_WS_URL to the backend WebSocket URL (Vercel does not proxy WebSockets)
function wsUrl() {
  if (import.meta.env.VITE_WS_URL) return import.meta.env.VITE_WS_URL;
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${window.location.host}/ws`;
}

// Subscribes to one room's events. onEvent gets { type, code, at }.
// Returns a function that closes the connection. Without a token it does nothing.
export function subscribeRoom(code, onEvent) {
  const token = getToken();
  if (!token) return () => {};

  const client = new Client({
    brokerURL: wsUrl(),
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 3000,
    onConnect: () => {
      client.subscribe(`/topic/room/${code.toUpperCase()}`, (msg) => {
        try {
          onEvent(JSON.parse(msg.body));
        } catch {
          // Bad message body: ignore it, polling will catch up
        }
      });
    },
    onStompError: () => {
      // Connection problem: polling keeps the page updated
    },
  });

  client.activate();
  return () => {
    client.deactivate();
  };
}