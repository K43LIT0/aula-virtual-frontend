import { useMemo } from "react";
import { qrMatrix } from "../lib/qr";

/** Código QR como SVG de un solo trazo. Usa el color del texto; el fondo y el margen los pone quien lo contiene. */
export function QrCode({ text, label, className = "" }) {
  const { d, n } = useMemo(() => {
    const m = qrMatrix(text);
    let d = "";
    m.forEach((row, y) => { let x = 0; while (x < row.length) { if (!row[x]) { x++; continue; } let w = 0; while (x + w < row.length && row[x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; } });
    return { d, n: m.length };
  }, [text]);
  return (
    <svg className={`qr ${className}`} viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
