// Piezas de movimiento del landing. Todo usa transform y opacity, y se apaga si la persona pidió menos movimiento.
import { Fragment, useEffect, useRef, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/** true si el sistema pide menos movimiento. Se actualiza si la persona cambia el ajuste. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = matchMedia(QUERY), on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Devuelve [ref, visto]: `visto` pasa a true la primera vez que el elemento entra en pantalla. */
export function useInView(threshold = 0.2) {
  const [el, setEl] = useState(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [el, seen, threshold]);
  return [setEl, seen];
}

/** Aparece al entrar en pantalla. `delay` escalona varios elementos hermanos (se multiplica por 90 ms en CSS). */
export function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, seen] = useInView();
  return <Tag ref={ref} className={`rv${seen ? " is-in" : ""} ${className}`} style={{ "--i": delay }} {...rest}>{children}</Tag>;
}

/** Cada palabra sube desde una máscara, una tras otra. `from` continúa la cuenta entre líneas. */
export function Words({ text, from = 0 }) {
  // El espacio va fuera de la máscara: dentro de un inline-block el espacio final se descarta y las palabras quedan pegadas.
  return text.split(" ").map((w, i) => (
    <Fragment key={i}><span className="w"><span style={{ "--i": from + i }}>{w}</span></span>{" "}</Fragment>
  ));
}

/** Escribe el texto cuando entra en pantalla. Reserva el espacio final para que nada se mueva. */
export function Typed({ text, onDone }) {
  const reduced = useReducedMotion();
  const [ref, seen] = useInView(0.6);
  const [n, setN] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setN(text.length); onDone?.(); return; }
    if (!seen) return;
    let i = 0;
    const id = setInterval(() => { i++; setN(i); if (i >= text.length) { clearInterval(id); onDone?.(); } }, 60);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduced, text]);
  return (
    <pre className="code" tabIndex={0} ref={ref} aria-label={text}>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      {!reduced && n < text.length && <span className="typed__cursor" aria-hidden="true" />}
      <span className="typed__rest" aria-hidden="true">{text.slice(n)}</span>
    </pre>
  );
}

/** Inclina el contenido hacia el puntero. Solo con mouse y sin "menos movimiento". */
export function Tilt({ children, className = "" }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  // El transform se escribe directo en el elemento: una variable CSS en el padre obligaría a recalcular los estilos de todos sus hijos en cada movimiento.
  const set = (rx, ry) => { if (ref.current) ref.current.style.transform = rx === 0 && ry === 0 ? "" : `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`; };
  const move = (e) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    set((-y * 8).toFixed(2), (x * 10).toFixed(2));
  };
  return <div ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={() => set(0, 0)}>{children}</div>;
}
