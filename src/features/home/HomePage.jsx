import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, ErrorAlert, LinkButton, Loading, PageHeader } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { Kbd } from "../../shared/ui/components";
import { useCountUp } from "../../shared/hooks/useCountUp";
import { useAuth } from "../../app/providers/AuthProvider";
import { useCourse } from "../course/CourseProvider";
import { currentClass, summarize } from "../course/progressMath";
import { classState, nextStep } from "../course/nextStep";
import "./home.css";

const WELCOME_KEY = (id) => `aula-welcome-${id}`;
const short = (name = "") => name.replace(/^Módulo \d+ — /, "");

/** Cada clase en la ruta: su estado se dice con forma y con texto, no solo con color. */
function Stop({ cls, st, current, locked, index }) {
  const state = st.done ? "done" : locked ? "locked" : current ? "current" : st.started ? "started" : "todo";
  const text = { done: "aprobada", current: "es tu siguiente paso", started: "en curso", todo: "pendiente", locked: "bloqueada hasta aprobar la anterior" }[state];
  if (locked) return (
    <span className="stop stop--locked" style={{ "--i": index }} role="img" aria-label={`Clase ${cls.n}: ${cls.titulo}. ${text}.`} title={`${cls.n}. ${cls.titulo} (${text})`}><Icon name="lock" size={14} /></span>
  );
  return (
    <Link to={`/aula/curso/${cls.n}/video`} className={`stop stop--${state}`} style={{ "--i": index }} aria-label={`Clase ${cls.n}: ${cls.titulo}. ${text}.`} title={`${cls.n}. ${cls.titulo} (${text})`}>
      {state === "done" ? <Icon name="check" size={16} /> : cls.n}
    </Link>
  );
}

/** Inicio del estudiante: qué sigue, cuánto lleva y la ruta completa. Un solo próximo paso, bien visible. */
export default function HomePage() {
  const { user } = useAuth();
  const { classes, modules, progress, error } = useCourse();
  const [welcome, setWelcome] = useState(() => { try { return !localStorage.getItem(WELCOME_KEY(user.id)); } catch { return false; } });
  const dismiss = () => { try { localStorage.setItem(WELCOME_KEY(user.id), "1"); } catch { /* sin almacenamiento */ } setWelcome(false); };

  const { pct, xp, finished } = summarize(classes, progress);
  const scores = classes.map((c) => progress.c[c.n]?.quiz).filter((x) => x != null);
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length / 5 : 0;
  const curN = classes.length ? currentClass(classes, progress) : 1;
  const pctN = useCountUp(pct), xpN = useCountUp(xp), avgN = useCountUp(avg, 900, 1);

  if (error) return <ErrorAlert error={error} />;
  if (!classes.length) return <><PageHeader title="Inicio" /><Loading /></>;

  const next = nextStep(classes, progress);
  const first = (user.name || "").split(" ")[0];

  return (
    <div className="home">
      <PageHeader title={`Hola, ${first}`} subtitle={next?.fresh && !scores.length && !pct ? "Empieza por la Clase 1. Aquí verás siempre qué sigue." : "Esto es lo que sigue y cómo vas."} />

      {welcome && (
        <section className="welcome" aria-labelledby="welcome-t">
          <h2 id="welcome-t">Así funciona el aula</h2>
          <ul>
            <li><Icon name="play" size={16} /><span>Cada clase tiene <b>video</b>, <b>guía de laboratorio</b> y un <b>desafío</b>. Se hacen en ese orden.</span></li>
            <li><Icon name="award" size={16} /><span>Tu nota final es el promedio de los 20 desafíos. Con <b>13 o más</b> recibes certificado; con menos, constancia.</span></li>
            <li><Icon name="search" size={16} /><span>Pulsa <Kbd>Ctrl K</Kbd> para ir a cualquier página o clase escribiendo unas letras.</span></li>
          </ul>
          <div className="actions">
            <Button onClick={dismiss}>Entendido</Button>
            <LinkButton to="/aula/ayuda" variant="ghost">Ver la ayuda completa</LinkButton>
          </div>
        </section>
      )}

      <section className="next" aria-labelledby="next-t">
        {next ? (
          <>
            <div className="next__body">
              <h2 id="next-t">{next.fresh ? "Empieza aquí" : "Continúa donde lo dejaste"}</h2>
              <p className="next__class"><span className="next__n">Clase {next.cls.n}</span> {next.cls.titulo}</p>
              <p className="next__what">{next.label}</p>
              <Parts cls={next.cls} progress={progress} />
            </div>
            <LinkButton to={`/aula/curso/${next.cls.n}/${next.tab}`} variant="accent" size="lg" icon="arrow-right">{next.fresh ? "Empezar la clase" : "Continuar"}</LinkButton>
          </>
        ) : (
          <>
            <div className="next__body">
              <h2 id="next-t">Aprobaste las 20 clases</h2>
              <p className="next__what">Tu documento ya está listo.</p>
            </div>
            <LinkButton to="/aula/certificacion" variant="accent" size="lg" icon="arrow-right">Ver mi certificación</LinkButton>
          </>
        )}
      </section>

      <section className="route" aria-labelledby="route-t">
        <h2 id="route-t">Tu ruta</h2>
        <div className="route__groups">
          {Object.entries(modules).map(([m, name], g) => (
            <div key={m} className="route__group" data-phase={m}>
              <h3>{short(name)}</h3>
              <div className="route__stops">
                {classes.filter((c) => String(c.modulo) === m).map((c) => (
                  <Stop key={c.n} cls={c} st={classState(c, progress.c[c.n])} current={next?.cls.n === c.n} locked={c.n > curN} index={c.n + g} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <ul className="legend" aria-label="Qué significa cada marca">
          <li><span className="stop stop--done" aria-hidden="true"><Icon name="check" size={14} /></span> Aprobada</li>
          <li><span className="stop stop--current" aria-hidden="true" /> Tu siguiente paso</li>
          <li><span className="stop stop--started" aria-hidden="true" /> En curso</li>
          <li><span className="stop stop--todo" aria-hidden="true" /> Pendiente</li>
          <li><span className="stop stop--locked" aria-hidden="true" /> Bloqueada hasta aprobar la anterior</li>
        </ul>
      </section>

      <section className="stats" aria-label="Tu avance">
        <dl className="facts">
          <div><dt>Progreso del curso</dt><dd className="num-inline">{pctN}%</dd></div>
          <div><dt>Clases aprobadas</dt><dd className="num-inline">{finished} / {classes.length}</dd></div>
          <div><dt>Puntos de experiencia</dt><dd className="num-inline">{xpN} XP</dd></div>
          <div><dt>Promedio actual</dt><dd className="num-inline">{avgN} / 20</dd></div>
        </dl>
        <p className="muted">Necesitas 13 de nota final para el certificado. <Link className="link" to="/aula/ayuda#nota">Cómo se calcula</Link></p>
        {scores.length > 0 && scores.length < classes.length && <Alert tone="info">Te faltan {classes.length - scores.length} desafíos para tener tu nota final.</Alert>}
      </section>
    </div>
  );
}

/** Las tres partes de la clase siguiente, con su estado. */
function Parts({ cls, progress }) {
  const st = classState(cls, progress.c[cls.n]);
  const parts = [["Video", st.video], ["Guía", st.guide], ["Desafío", st.quiz]];
  return (
    <ol className="parts" aria-label="Partes de la clase">
      {parts.map(([label, ok]) => (
        <li key={label} className={ok ? "is-ok" : ""}><span className="parts__mark" aria-hidden="true">{ok && <Icon name="check" size={12} />}</span>{label}<span className="sr-only">{ok ? " (hecho)" : " (pendiente)"}</span></li>
      ))}
    </ol>
  );
}
