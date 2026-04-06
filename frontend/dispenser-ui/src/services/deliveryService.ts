import type { DeliveryRequest, DeliveryResponse } from '../types';

const API_BASE = '/api';

export async function sendDelivery(request: DeliveryRequest): Promise<DeliveryResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}/delivery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        position: request.position,
        quantity: request.quantity,
        host:     request.host,
        port:     request.port,
        name:     request.name,
      }),
    });
  } catch (networkError) {
    throw new DeliveryServiceError('Nao foi possivel conectar ao servidor. O backend esta em execucao?', 0);
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      body !== null && typeof body === 'object' && 'detail' in body
        ? String((body as Record<string, unknown>).detail)
        : `Requisicao falhou com status ${response.status}`;

    throw new DeliveryServiceError(detail, response.status);
  }

  return body as DeliveryResponse;
}

export class DeliveryServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'DeliveryServiceError';
  }
}
