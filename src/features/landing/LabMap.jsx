import { useState } from "react";
import { useReducedMotion } from "./motion";

/* Paquetes que viajan por la red: salen de Kali, cruzan la red Host-Only hasta un objetivo y regresa la respuesta. */
const PACKETS = [
  { path: "M147 164 V218 H114 V272", tone: "ph1", begin: "1.9s", dur: "2.4s" },
  { path: "M114 272 V218 H147 V164", tone: "ph3", begin: "3.1s", dur: "2.4s" },
  { path: "M147 164 V218 H280 V272", tone: "ph1", begin: "4.6s", dur: "2.6s" },
  { path: "M280 272 V218 H147 V164", tone: "ph3", begin: "5.9s", dur: "2.6s" },
  { path: "M413 164 V218 H446 V272", tone: "ph2", begin: "7.3s", dur: "2.4s" },
];

/* Dónde se practica cada pieza del laboratorio. Los números salen de las guías del curso. */
const PIECES = {
  kali: { name: "Kali Linux", note: "Tu estación de trabajo", tone: "lab", classes: [2, 4] },
  pc: { name: "Tu PC", note: "Anfitrión con VMware", tone: "", classes: [1, 2] },
  net: { name: "Red Host-Only", note: "192.168.56.0/24, sin salida a Internet", tone: "net", classes: [5, 6] },
  msf: { name: "Metasploitable 2", note: "192.168.56.102", tone: "tgt", classes: [3, 8, 13] },
  dvwa: { name: "DVWA", note: "Aplicación web vulnerable", tone: "tgt", classes: [16, 17, 18] },
  juice: { name: "Juice Shop", note: "Aplicación web vulnerable", tone: "tgt", classes: [16, 19] },
};

/** Una pieza del mapa: es un botón (teclado y lector de pantalla incluidos). */
function Piece({ id, index, selected, onSelect, tone, children }) {
  const p = PIECES[id];
  const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(id); } };
  return (
    <g className={`d-node d-node--${index}${selected ? " is-selected" : ""}`} data-tone={tone} role="button" tabIndex={0}
      aria-pressed={selected} aria-label={`${p.name}. Ver en qué clases se practica.`} onClick={() => onSelect(id)} onKeyDown={key}>
      {children}
    </g>
  );
}

/**
 * Mapa del laboratorio aislado. Al cargar, un barrido enciende las piezas una vez; después cada pieza
 * se puede tocar para ver en qué clases del curso se practica.
 */
export function LabMap({ classes = [] }) {
  const [sel, setSel] = useState("kali");
  const reduced = useReducedMotion();
  const p = PIECES[sel];
  const title = (n) => classes.find((c) => c.n === n)?.titulo;
  const S = (id) => ({ selected: sel === id, onSelect: setSel });

  return (
    <figure className="map">
      <svg viewBox="0 0 560 384" role="group" aria-labelledby="map-t" className="map__svg">
        <title id="map-t">Mapa interactivo de tu laboratorio aislado</title>

        <rect className="d-ext" x="396" y="4" width="148" height="34" rx="8" />
        <text className="d-sub" x="470" y="26" textAnchor="middle">Internet</text>
        <line className="d-cut" x1="470" y1="38" x2="470" y2="56" />
        <g className="d-block"><line x1="458" y1="40" x2="482" y2="54" /><line x1="482" y1="40" x2="458" y2="54" /></g>
        <text className="d-warn" x="446" y="52" textAnchor="end">sin salida</text>

        <rect className="d-bound" x="16" y="56" width="528" height="320" rx="20" />
        <text className="d-scope" x="36" y="84">Alcance autorizado: 192.168.56.0/24</text>

        <g className="d-link">
          <line x1="147" y1="164" x2="147" y2="200" /><line x1="413" y1="164" x2="413" y2="200" />
          <line x1="114" y1="236" x2="114" y2="272" /><line x1="280" y1="236" x2="280" y2="272" /><line x1="446" y1="236" x2="446" y2="272" />
        </g>

        <Piece id="kali" index={1} tone="lab" {...S("kali")}><rect x="40" y="104" width="214" height="60" rx="12" /><text className="d-name" x="147" y="132" textAnchor="middle">Kali Linux</text><text className="d-sub" x="147" y="151" textAnchor="middle">Tu estación de trabajo</text></Piece>
        <Piece id="pc" index={2} {...S("pc")}><rect x="306" y="104" width="214" height="60" rx="12" /><text className="d-name" x="413" y="132" textAnchor="middle">Tu PC</text><text className="d-sub" x="413" y="151" textAnchor="middle">Anfitrión (VMware)</text></Piece>
        <Piece id="net" index={3} tone="net" {...S("net")}><rect x="40" y="200" width="480" height="36" rx="10" /><text className="d-mono" x="280" y="223" textAnchor="middle">Red Host-Only · 192.168.56.0/24</text></Piece>
        <Piece id="msf" index={4} tone="tgt" {...S("msf")}><rect x="40" y="272" width="148" height="64" rx="12" /><text className="d-name" x="114" y="298" textAnchor="middle">Metasploitable 2</text><text className="d-mono d-sub" x="114" y="319" textAnchor="middle">192.168.56.102</text></Piece>
        <Piece id="dvwa" index={5} tone="tgt" {...S("dvwa")}><rect x="206" y="272" width="148" height="64" rx="12" /><text className="d-name" x="280" y="298" textAnchor="middle">DVWA</text><text className="d-sub" x="280" y="319" textAnchor="middle">Aplicación web</text></Piece>
        <Piece id="juice" index={6} tone="tgt" {...S("juice")}><rect x="372" y="272" width="148" height="64" rx="12" /><text className="d-name" x="446" y="298" textAnchor="middle">Juice Shop</text><text className="d-sub" x="446" y="319" textAnchor="middle">Aplicación web</text></Piece>
        <text className="d-cap" x="36" y="362">Todo son máquinas virtuales tuyas.</text>

        {!reduced && (
          <g aria-hidden="true" className="d-packets">
            {PACKETS.map((k, i) => (
              <circle key={i} r="5" className={`d-packet d-packet--${k.tone}`} opacity="0">
                <animateMotion path={k.path} dur={k.dur} begin={k.begin} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur={k.dur} begin={k.begin} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        )}

        <rect className="d-sweep" x="16" y="56" width="528" height="3" rx="1.5" />
      </svg>

      <figcaption className="map__info" aria-live="polite" style={{ "--tone": `var(--ph${{ lab: 1, net: 2, tgt: 3 }[p.tone] || 4})` }}>
        <p className="map__what"><b>{p.name}</b> <span>· {p.note}</span></p>
        <ul className="map__classes">
          {p.classes.map((n) => <li key={n}>Clase {n}{title(n) ? ` · ${title(n)}` : ""}</li>)}
        </ul>
        <p className="map__hint">Toca otra pieza del laboratorio para ver dónde se practica.</p>
      </figcaption>
    </figure>
  );
}
