import { useState } from "react";
import { Alert, Button, Chip, CopyButton } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { useCourse } from "./CourseProvider";

/** Agrupa los elementos de un paso: listas numeradas (que continúan la cuenta), comandos y avisos. */
function toBlocks(items) {
  const blocks = []; let count = 0;
  for (const it of items) {
    if (it.k === "a") {
      let last = blocks[blocks.length - 1];
      if (!last || last.type !== "list") { last = { type: "list", start: count + 1, items: [] }; blocks.push(last); }
      last.items.push(it.t); count++;
    } else blocks.push({ type: it.k, text: it.t });
  }
  return blocks;
}

function StepItems({ items }) {
  return toBlocks(items).map((b, i) => {
    if (b.type === "list") return <ol key={i} className="list-steps" start={b.start}>{b.items.map((t, j) => <li key={j}>{t}</li>)}</ol>;
    if (b.type === "cmd") return <div key={i} className="code-block"><CopyButton text={b.text} className="code-block__copy">Copiar</CopyButton>{b.text}</div>;
    if (b.type === "ok") return <Alert key={i} tone="ok"><b>Debes ver:</b> {b.text}</Alert>;
    return <Alert key={i} tone="note"><b>Nota:</b> {b.text}</Alert>;
  });
}

export function GuideTab({ cls, s, onNext }) {
  const { updateClass } = useCourse();
  const firstOpen = (() => { for (let i = 0; i < cls.pasos.length; i++) if (!s.pasos.includes(i)) return i; return -1; })();
  const [open, setOpen] = useState(() => new Set(firstOpen >= 0 ? [firstOpen] : []));

  const toggleOpen = (i) => setOpen((o) => { const n = new Set(o); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const toggleDone = (i) => {
    const pasos = s.pasos.includes(i) ? s.pasos.filter((x) => x !== i) : [...s.pasos, i];
    updateClass(cls.n, { pasos });
    if (!s.pasos.includes(i) && i + 1 < cls.pasos.length) {
      setOpen((o) => new Set(o).add(i + 1));
      requestAnimationFrame(() => document.getElementById(`step-${i + 1}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  return (
    <>
      <div className="card">
        <h2>Antes de empezar</h2>
        <ul className="list-plain">{cls.antes.map((a, i) => <li key={i}>{a}</li>)}</ul>
        <Alert tone="warn"><b>Recuerda:</b> todo se hace contra TUS máquinas virtuales en la red Host-Only aislada, nunca contra equipos sin autorización escrita.</Alert>
      </div>

      <h2 className="mt-6">Laboratorio paso a paso <Chip>{s.pasos.length}/{cls.pasos.length} pasos</Chip></h2>
      {cls.pasos.map((p, i) => {
        const done = s.pasos.includes(i), isOpen = open.has(i);
        return (
          <div key={i} id={`step-${i}`} className={`step${done ? " is-done" : ""}${isOpen ? " is-open" : ""}`}>
            <button type="button" aria-expanded={isOpen} aria-controls={`step-body-${i}`} onClick={() => toggleOpen(i)}>
              <span className="step__num">{done ? <Icon name="check" size={16} /> : i + 1}</span>
              <h3>{p.t.replace(/^Paso \d+ — /, "")}</h3>
              <span className="step__min">{p.min} min</span>
              <Icon name="chev" size={18} className="step__chev" />
            </button>
            <div className="step__body" id={`step-body-${i}`}>
              <div className="step__inner">
                <StepItems items={p.items} />
                <Button className="step__done" variant={done ? "ghost" : ""} onClick={() => toggleDone(i)}>
                  {done ? "Desmarcar paso" : <><Icon name="check" size={16} /> Terminé este paso</>}
                </Button>
              </div>
            </div>
          </div>
        );
      })}

      <div className="card"><h2>Qué entregar</h2><ul className="list-plain">{cls.entrega.map((a, i) => <li key={i}>{a}</li>)}</ul></div>
      <div className="card">
        <h2>Problemas frecuentes</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Síntoma</th><th>Qué hacer</th></tr></thead>
            <tbody>{cls.problemas.map((p, i) => <tr key={i}><td>{p[0]}</td><td>{p[1]}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
      <div className="actions"><Button variant="accent" onClick={onNext}>Ir al quiz <Icon name="arrow-right" size={16} /></Button></div>
    </>
  );
}
