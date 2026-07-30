'use client';

import { useState } from 'react';

/**
 * A small Client Component island: a quantity stepper on an otherwise fully
 * server-rendered page. It exists to make the boundary concrete — this is the only
 * interactive widget on the detail page, so it is the only thing that needs to be
 * a Client Component, and therefore the only component whose JavaScript ships.
 *
 * The rest of the page stays server-rendered. "Client islands in a server sea" is
 * the mental model, and keeping the islands small is how an App Router app keeps
 * its bundle small.
 */
export function QuantityStepper({ max }: { max: number }) {
  const [quantity, setQuantity] = useState(1);
  const clamp = (n: number) => Math.min(Math.max(n, 1), max);

  return (
    <div className="stepper">
      <span className="label">Quantity</span>
      <div className="stepper__controls">
        <button
          aria-label="Decrease quantity"
          className="stepper__btn"
          disabled={quantity <= 1}
          onClick={() => setQuantity((q) => clamp(q - 1))}
          type="button"
        >
          −
        </button>
        <span aria-live="polite" className="stepper__value">
          {quantity}
        </span>
        <button
          aria-label="Increase quantity"
          className="stepper__btn"
          disabled={quantity >= max}
          onClick={() => setQuantity((q) => clamp(q + 1))}
          type="button"
        >
          +
        </button>
      </div>
    </div>
  );
}
