import { useState } from "react";

const OPTIONS = ["NAT", "Host-Only", "Ninguno", "Bridged"];
const RIGHT = 1;

/** Pregunta de ejemplo del desafío. No califica nada: es solo una muestra para quien visita la página. */
export function TryQuestion() {
  const [picked, setPicked] = useState(null);
  const mark = (i) => (picked == null ? "" : i === RIGHT ? "is-right" : i === picked ? "is-wrong" : "");
  const tag = (i) => (picked == null ? undefined : i === RIGHT ? "Correcta" : i === picked ? "Tu respuesta" : undefined);

  return (
    <article className="try">
      <h3>Prueba una pregunta del desafío</h3>
      <p className="try__q">¿Qué modo de red garantiza el aislamiento del laboratorio?</p>
      <div className="try__opts" role="group" aria-label="Opciones">
        {OPTIONS.map((o, i) => (
          <button key={o} type="button" className={`try__opt ${mark(i)}`} data-mark={tag(i)} disabled={picked != null} onClick={() => setPicked(i)}>
            <span>{"ABCD"[i]}</span>{o}
          </button>
        ))}
      </div>
      <p className="try__fb" aria-live="polite">
        {picked != null && `${picked === RIGHT ? "¡Correcto! " : "Casi. "}Host-Only conecta las máquinas virtuales entre sí y con tu PC, sin salida a Internet.`}
      </p>
    </article>
  );
}
