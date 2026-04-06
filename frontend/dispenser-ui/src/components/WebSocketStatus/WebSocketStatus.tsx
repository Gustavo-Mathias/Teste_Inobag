import type { WebSocketConnectionStatus } from '../../types';
import styles from './WebSocketStatus.module.css';

interface WebSocketStatusProps {
  status: WebSocketConnectionStatus;
}

const STATUS_LABELS: Record<WebSocketConnectionStatus, string> = {
  connected: 'Conectado',
  disconnected: 'Desconectado',
  reconnecting: 'Reconectando...',
};

export function WebSocketStatus({ status }: WebSocketStatusProps) {
  return (
    <div
      className={`${styles.container} ${styles[status]}`}
      role="status"
      aria-label={`WebSocket: ${STATUS_LABELS[status]}`}
    >
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label}>{STATUS_LABELS[status]}</span>
    </div>
  );
}
