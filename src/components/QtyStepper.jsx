import { Minus, Plus } from '@phosphor-icons/react';
import { MAX_QTY } from '../lib/cart.js';

export default function QtyStepper({ value, onChange, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Quitar una unidad">
        <Minus aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Agregar una unidad">
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}
