import type { Notification } from '../../types';
import styles from './NotificationArea.module.css';

interface NotificationAreaProps {
  notifications: Notification[];
}

export function NotificationArea({ notifications }: NotificationAreaProps) {
  return (
    <section className={styles.container} aria-label="Alertas em tempo real" aria-live="polite">
      <h2 className={styles.title}>Alertas em Tempo Real</h2>

      {notifications.length === 0 ? (
        <p className={styles.empty}>Aguardando eventos do dispenser...</p>
      ) : (
        <ul className={styles.list}>
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} />
          ))}
        </ul>
      )}
    </section>
  );
}

interface NotificationItemProps {
  notification: Notification;
}



function NotificationItem({ notification }: NotificationItemProps) {
  const { message, timestamp, type } = notification;

  return (
    <li className={`${styles.item} ${styles[type]}`}>
      <span className={styles.message}>{message}</span>
      <time
        className={styles.timestamp}
        dateTime={timestamp.toISOString()}
        title={timestamp.toLocaleString('pt-BR')}
      >
        {timestamp.toLocaleTimeString('pt-BR')}
      </time>
    </li>
  );
}
