import { useCallback, useEffect, useRef, useState } from 'react';
import type { WebSocketConnectionStatus } from '../types';

const WS_URL = 'ws://localhost:9001';
const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;

interface UseWebSocketOptions {
  onMessage: (data: unknown) => void;
}

interface UseWebSocketResult {
  status: WebSocketConnectionStatus;
  sendMessage: (data: string) => void;
}

export function useWebSocket({ onMessage }: UseWebSocketOptions): UseWebSocketResult {
  const [status, setStatus] = useState<WebSocketConnectionStatus>('disconnected');

  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const connectRef = useRef<() => void>(() => undefined);

  const sendMessage = useCallback((data: string): void => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data);
    } else {
      console.warn('[WebSocket] Nao foi possivel enviar mensagem: socket nao esta aberto.');
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const connect = () => {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isMounted) return;
        setStatus('connected');
        reconnectAttemptRef.current = 0;
      };

      ws.onmessage = (event: MessageEvent<string>) => {
        try {
          const parsed: unknown = JSON.parse(event.data);
          onMessageRef.current(parsed);
        } catch {
          console.warn('[WebSocket] Nao foi possivel parsear a mensagem:', event.data);
        }
      };

      ws.onerror = () => {
        if (!isMounted) return;
        setStatus('reconnecting');
      };

      ws.onclose = () => {
        if (!isMounted) return;
        setStatus('reconnecting');

        const attempt = reconnectAttemptRef.current;
        const delay = Math.min(BASE_DELAY_MS * Math.pow(2, attempt), MAX_DELAY_MS);
        reconnectAttemptRef.current += 1;

        reconnectTimerRef.current = setTimeout(() => {
          if (isMounted) connectRef.current();
        }, delay);
      };
    };

    connectRef.current = connect;
    connect();

    return () => {
      isMounted = false;
      if (reconnectTimerRef.current !== null) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { status, sendMessage };
}
