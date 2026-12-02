import { useEffect, useState } from "react";

/** Cuenta de 0 al valor con una curva suave. Con "menos movimiento" muestra el valor final de inmediato. */
export function useCountUp(target, ms = 900, decimals = 0) {
  const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [v, setV] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce) { setV(target); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms), eased = 1 - Math.pow(1 - p, 4);
      setV(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduce]);
  return decimals ? v.toFixed(decimals) : Math.round(v);
}
