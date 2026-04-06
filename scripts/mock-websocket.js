const path = require('path');

// Resolve o módulo ws: tenta scripts/node_modules primeiro, cai para node_modules do frontend.
let WebSocketServer;
try {
  ({ WebSocketServer } = require('ws'));
} catch {
  const wsPath = path.resolve(
    __dirname, '..', 'frontend', 'dispenser-ui', 'node_modules', 'ws',
  );
  ({ WebSocketServer } = require(wsPath));
}

const wss = new WebSocketServer({ port: 9001 });
console.log('Servidor WebSocket mock rodando em ws://localhost:9001');

function makeDeliveryEvent(position) {
  return JSON.stringify({
    device: 'machine_1',
    items: [{ detected: true, item: 1, item_literal: position }],
    topic: 'delivery',
    value: 'delivered',
  });
}

// activeSensors: objeto com as chaves dos sensores que estão ativos
// (ex: { 'hatch-opened': true }). Chaves ausentes equivalem a false.
function makeSensorsEvent(activeSensors = {}) {
  return JSON.stringify({
    device: 'machine_1',
    sensors: {
      'door-opened':      activeSensors['door-opened']      === true,
      'drawers-unlocked': activeSensors['drawers-unlocked'] === true,
      'hatch-opened':     activeSensors['hatch-opened']     === true,
    },
    topic: 'sensors',
  });
}

wss.on('connection', (ws) => {
  console.log('Cliente conectado');

  // Coleta todos os timers ativos para garantir limpeza no disconnect.
  const activeTimers = [];

  // Estado inicial da máquina: todos os sensores false (idle).
  const initTimer = setTimeout(() => {
    if (ws.readyState === ws.OPEN) {
      ws.send(makeSensorsEvent());
    }
  }, 1000);
  activeTimers.push(initTimer);

  // Sequência de entrega disparada quando o frontend envia { action: 'delivery', position }.
  // Simula a abertura física, separação do item e fechamento da máquina.
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.action === 'delivery' && msg.position) {
        const pos = msg.position;
        const sequence = [
          [   0, () => ws.send(makeSensorsEvent({ 'hatch-opened': true }))],
          [ 800, () => ws.send(makeSensorsEvent({ 'drawers-unlocked': true, 'hatch-opened': true }))],
          [1800, () => ws.send(makeDeliveryEvent(pos))],
          [2800, () => ws.send(makeSensorsEvent({ 'hatch-opened': true }))],
          [3800, () => ws.send(makeSensorsEvent())],
        ];
        for (const [delay, send] of sequence) {
          const t = setTimeout(() => {
            if (ws.readyState === ws.OPEN) send();
          }, delay);
          activeTimers.push(t);
        }
      }
    } catch {
      // Ignora mensagens malformadas.
    }
  });

  ws.on('close', () => {
    console.log('Cliente desconectado');
    for (const t of activeTimers) clearTimeout(t);
  });
});
