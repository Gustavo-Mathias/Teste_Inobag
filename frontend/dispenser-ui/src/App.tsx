import { useCallback, useRef, useState } from 'react';
import { ConfigPanel } from './components/ConfigPanel/ConfigPanel';
import { DispenserGrid } from './components/DispenserGrid/DispenserGrid';
import { NotificationArea } from './components/NotificationArea/NotificationArea';
import { WebSocketStatus } from './components/WebSocketStatus/WebSocketStatus';
import { useWebSocket } from './hooks/useWebSocket';
import { useDelivery } from './hooks/useDelivery';
import type {
  DispenserConfig,
  Notification,
  NotificationType,
  DeliveryEvent,
  SensorsEvent,
  SensorsData,
  DeliveryPosition,
} from './types';
import styles from './App.module.css';

const DEFAULT_CONFIG: DispenserConfig = {
  host: 'http://localhost',
  port: 8083,
  name: 'dispenser_1',
};

const MAX_NOTIFICATIONS = 50;

export function App() {
  const [config, setConfig] = useState<DispenserConfig>(DEFAULT_CONFIG);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const { positionStates, lastError, sendDeliveryCommand } = useDelivery();

  const prevSensorsRef = useRef<SensorsData>({});

  const addNotification = useCallback((message: string, type: NotificationType) => {
    const notification: Notification = {
      id: crypto.randomUUID(),
      message,
      timestamp: new Date(),
      type,
    };
    setNotifications((prev) => [notification, ...prev].slice(0, MAX_NOTIFICATIONS));
  }, []);

  const handleWebSocketMessage = useCallback(
    (data: unknown) => {
      if (data === null || typeof data !== 'object' || !('topic' in data)) {
        console.warn('[App] Mensagem WS recebida sem topic:', data);
        return;
      }

      const raw = data as { topic: unknown };
      if (typeof raw.topic !== 'string') {
        console.warn('[App] Topic da mensagem WS nao e uma string:', raw.topic);
        return;
      }

      switch (raw.topic) {
        case 'delivery':
          handleDeliveryEvent(data as DeliveryEvent, addNotification);
          break;
        case 'sensors': {
          const sensors = (data as SensorsEvent).sensors ?? {};
          handleSensorsEvent(sensors, prevSensorsRef.current, addNotification);
          prevSensorsRef.current = { ...sensors };
          break;
        }
        default:
          console.warn('[App] Topic WebSocket desconhecido:', raw.topic);
      }
    },
    [addNotification],
  );

  const { status: wsStatus, sendMessage } = useWebSocket({ onMessage: handleWebSocketMessage });

  const handleDeliver = useCallback(
    (position: DeliveryPosition) => {
      void sendDeliveryCommand(position, config).then((success) => {
        if (success) {
          sendMessage(JSON.stringify({ action: 'delivery', position }));
        }
      });
    },
    [sendDeliveryCommand, config, sendMessage],
  );

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoName}>INOBAG</span>
          <span className={styles.logoTagline}>Automação Simples e Segura</span>
        </div>
        <WebSocketStatus status={wsStatus} />
      </header>

      <main className={styles.main}>
        <ConfigPanel config={config} onChange={setConfig} />
        <DispenserGrid
          positionStates={positionStates}
          onDeliver={handleDeliver}
          lastError={lastError}
        />
        <NotificationArea notifications={notifications} />
      </main>
    </div>
  );
}

function handleDeliveryEvent(
  event: DeliveryEvent,
  addNotification: (message: string, type: NotificationType) => void,
): void {
  const items = Array.isArray(event.items) ? event.items : [];

  for (const item of items) {
    const label = item?.item_literal ?? 'desconhecido';
    addNotification(`Item ${label} entregue com sucesso`, 'delivery');
  }
}

function handleSensorsEvent(
  sensors: SensorsData,
  prev: SensorsData,
  addNotification: (message: string, type: NotificationType) => void,
): void {
  if (sensors['door-opened'] === true && prev['door-opened'] !== true) {
    addNotification('Porta aberta', 'sensor');
  } else if (sensors['door-opened'] !== true && prev['door-opened'] === true) {
    addNotification('Porta fechada', 'sensor');
  }

  if (sensors['drawers-unlocked'] === true && prev['drawers-unlocked'] !== true) {
    addNotification('Gavetas destravadas', 'sensor');
  } else if (sensors['drawers-unlocked'] !== true && prev['drawers-unlocked'] === true) {
    addNotification('Gavetas travadas', 'sensor');
  }

  if (sensors['hatch-opened'] === true && prev['hatch-opened'] !== true) {
    addNotification('Hatch aberto', 'sensor');
  } else if (sensors['hatch-opened'] !== true && prev['hatch-opened'] === true) {
    addNotification('Hatch fechado', 'sensor');
  }
}
