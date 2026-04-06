import { useCallback, useState } from 'react';
import { sendDelivery, DeliveryServiceError } from '../services/deliveryService';
import type { DeliveryPosition, DeliveryState, DispenserConfig } from '../types';

const POSITIONS: DeliveryPosition[] = ['A1', 'A2', 'B1', 'B2'];

const SUCCESS_RESET_MS = 2_000;
const ERROR_RESET_MS = 4_000;

type PositionStateMap = Record<DeliveryPosition, DeliveryState>;

const buildInitialState = (): PositionStateMap =>
  Object.fromEntries(POSITIONS.map((p) => [p, 'idle'])) as PositionStateMap;

interface UseDeliveryResult {
  positionStates: PositionStateMap;
  lastError: string | null;
  sendDeliveryCommand: (position: DeliveryPosition, config: DispenserConfig) => Promise<boolean>;
}

export function useDelivery(): UseDeliveryResult {
  const [positionStates, setPositionStates] = useState<PositionStateMap>(buildInitialState);
  const [lastError, setLastError] = useState<string | null>(null);

  const setPositionState = (position: DeliveryPosition, state: DeliveryState) => {
    setPositionStates((prev) => ({ ...prev, [position]: state }));
  };

  const sendDeliveryCommand = useCallback(
    async (position: DeliveryPosition, config: DispenserConfig) => {
      setPositionState(position, 'loading');
      setLastError(null);

      try {
        await sendDelivery({
          position,
          quantity: 1,
          host: config.host,
          port: config.port,
          name: config.name,
        });

        setPositionState(position, 'success');
        setTimeout(() => setPositionState(position, 'idle'), SUCCESS_RESET_MS);
        return true;
      } catch (err) {
        const message =
          err instanceof DeliveryServiceError
            ? err.message
            : 'Erro inesperado. Verifique o console para mais detalhes.';

        setLastError(message);
        setPositionState(position, 'error');
        setTimeout(() => setPositionState(position, 'idle'), ERROR_RESET_MS);
        return false;
      }
    },
    [],
  );

  return { positionStates, lastError, sendDeliveryCommand };
}
