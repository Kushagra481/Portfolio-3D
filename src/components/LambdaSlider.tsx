'use client';

import { useId, useState } from 'react';
import { scrollState } from '@/lib/progress';
import s from './site.module.css';

/** Drives the deepinv illustration: a higher regulariser weight smooths the noisy sphere. */
export function LambdaSlider() {
  const id = useId();
  const [v, setV] = useState(scrollState.lambda);
  return (
    <div className={s.slider}>
      <label htmlFor={id}>
        <span>Drag to reconstruct. Regulariser weight</span>
        <output htmlFor={id} className="num">λ = {(v * 0.1).toFixed(3)}</output>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={v}
        onChange={(e) => { const x = Number(e.target.value); scrollState.lambda = x; setV(x); }}
      />
      <p className={s.illus}>Illustration: a noisy surface smoothed by a total-variation style penalty. The orange path on the polytope is a simplex-style walk across an LP feasible region (cuOpt).</p>
    </div>
  );
}
