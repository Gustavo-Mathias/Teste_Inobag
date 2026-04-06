import type { DeliveryPosition, DeliveryState } from '../../types';
import styles from './DispenserGrid.module.css';

const POSITIONS: DeliveryPosition[] = ['A1', 'A2', 'B1', 'B2'];

interface DispenserGridProps {
  positionStates: Record<DeliveryPosition, DeliveryState>;
  onDeliver: (position: DeliveryPosition) => void;
  lastError: string | null;
}

export function DispenserGrid({ positionStates, onDeliver, lastError }: DispenserGridProps) {
  return (
    <section className={styles.container} aria-label="Posicoes do Dispenser">
      <h2 className={styles.title}>Posicoes</h2>

      {lastError !== null && (
        <div className={styles.errorBanner} role="alert">
          {lastError}
        </div>
      )}

      <div className={styles.grid}>
        {POSITIONS.map((position) => (
          <PositionCard
            key={position}
            position={position}
            state={positionStates[position]}
            onDeliver={() => onDeliver(position)}
          />
        ))}
      </div>
    </section>
  );
}

interface PositionCardProps {
  position: DeliveryPosition;
  state: DeliveryState;
  onDeliver: () => void;
}

const STATE_LABELS: Record<DeliveryState, string> = {
  idle: 'Pronto',
  loading: 'Enviando...',
  success: 'Entregue!',
  error: 'Erro',
};

const STATE_BUTTON_LABELS: Record<DeliveryState, string> = {
  idle: 'Entregar',
  loading: 'Aguarde...',
  success: 'Entregue!',
  error: 'Tentar novamente',
};

function PositionCard({ position, state, onDeliver }: PositionCardProps) {
  const isDisabled = state === 'loading';

  return (
    <div
      className={`${styles.card} ${styles[state]}`}
      aria-label={`Posicao ${position} - ${STATE_LABELS[state]}`}
    >
      <span className={styles.positionLabel}>{position}</span>
      <span className={styles.stateLabel}>{STATE_LABELS[state]}</span>
      <button
        className={styles.button}
        onClick={onDeliver}
        disabled={isDisabled}
        aria-busy={isDisabled}
        aria-label={`Entregar posicao ${position}`}
      >
        {STATE_BUTTON_LABELS[state]}
      </button>
    </div>
  );
}
