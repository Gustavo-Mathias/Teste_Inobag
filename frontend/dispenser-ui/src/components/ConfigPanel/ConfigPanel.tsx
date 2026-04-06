import type { ChangeEvent } from 'react';
import type { DispenserConfig } from '../../types';
import styles from './ConfigPanel.module.css';

interface ConfigPanelProps {
  config: DispenserConfig;
  onChange: (config: DispenserConfig) => void;
}

export function ConfigPanel({ config, onChange }: ConfigPanelProps) {
  const handleStringChange =
    (field: 'host' | 'name') =>
    (e: ChangeEvent<HTMLInputElement>) => {
      onChange({ ...config, [field]: e.target.value });
    };

  const handlePortChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value)) {
      onChange({ ...config, port: value });
    }
  };

  return (
    <section className={styles.container} aria-label="Configuracao do Dispenser">
      <h2 className={styles.title}>Configuracao</h2>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="config-host">Host</label>
          <input
            id="config-host"
            type="text"
            value={config.host}
            onChange={handleStringChange('host')}
            placeholder="http://localhost"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="config-port">Porta</label>
          <input
            id="config-port"
            type="number"
            value={config.port}
            onChange={handlePortChange}
            min={1}
            max={65535}
            placeholder="8083"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="config-name">Nome do Dispenser</label>
          <input
            id="config-name"
            type="text"
            value={config.name}
            onChange={handleStringChange('name')}
            placeholder="dispenser_1"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>
    </section>
  );
}
