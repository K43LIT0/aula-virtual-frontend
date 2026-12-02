import { Link, useMatch } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon";
import { Button } from "../../shared/ui/components";
import { useCourse } from "./CourseProvider";
import { currentClass, quizDone, summarize } from "./progressMath";
import { classState } from "./nextStep";
import { useConfirm, useToast } from "../../shared/feedback/FeedbackProvider";

/** Avance del curso (solo estudiantes), lista de clases por módulo y reinicio de video y guía. */
export function CourseSidebar() {
  const { classes, modules, progress, canSave, resetGuide } = useCourse();
  const match = useMatch("/aula/curso/:clase/*");
  const current = match ? Number(match.params.clase) : progress.last || 1;
  if (!classes.length) return null;
  const { pct, xp, finished } = summarize(classes, progress);
  const cur = canSave ? currentClass(classes, progress) : Infinity; // clases posteriores a la actual están bloqueadas

  return (
    <div>
      {canSave && (
        <div className="progress" aria-live="polite">
          <div className="progress__top"><span>Progreso del curso</span><b>{pct}%</b></div>
          <progress className="meter meter--wide" max="100" value={pct} aria-label="Progreso del curso" />
          <div className="progress__xp">{xp} XP · {finished}/{classes.length} clases completadas</div>
        </div>
      )}
      <nav aria-label="Clases del curso">
        {Object.entries(modules).map(([m, name]) => (
          <div key={m}>
            <div className="nav-module">{name}</div>
            {classes.filter((c) => String(c.modulo) === m).map((c) => {
              const done = quizDone(progress.c[c.n]);
              const st = classState(c, progress.c[c.n]);
              if (c.n > cur) return (
                <span key={c.n} className="lesson-item is-locked" aria-disabled="true">
                  <span className="lesson-item__dot"><Icon name="lock" size={14} /></span>
                  <span className="lesson-item__title">{c.titulo}</span>
                  <span className="sr-only">Bloqueada: aprueba el desafío de la clase anterior para abrirla</span>
                </span>
              );
              return (
                <Link key={c.n} to={`/aula/curso/${c.n}/video`} aria-current={c.n === current ? "page" : undefined}
                  className={`lesson-item${c.n === current ? " is-active" : ""}${done ? " is-done" : ""}`}>
                  <span className="lesson-item__dot">{done ? <Icon name="check" size={14} /> : c.n}</span>
                  <span className="lesson-item__title">{c.titulo}</span>
                  <span className="pips" aria-hidden="true"><i className={st.video ? "on" : ""} /><i className={st.guide ? "on" : ""} /><i className={st.quiz ? "on" : ""} /></span>
                  <span className="sr-only">{`Video ${st.video ? "visto" : "pendiente"}, guía ${st.guide ? "completa" : "pendiente"}, desafío ${st.quiz ? "aprobado" : "pendiente"}`}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      {canSave && <ResetGuide onConfirm={resetGuide} />}
    </div>
  );
}

/** Reiniciar es destructivo: pide confirmación con un diálogo y avisa del resultado (heurísticas 3, 4 y 5). */
function ResetGuide({ onConfirm }) {
  const confirm = useConfirm(), toast = useToast();
  const click = async () => {
    const ok = await confirm({ title: "¿Reiniciar video y guía?", body: "Se borra lo que marcaste como visto y completado en todas las clases. Las notas de tus desafíos se conservan.", confirmLabel: "Reiniciar", tone: "danger" });
    if (ok) { onConfirm(); toast({ tone: "ok", text: "Video y guía reiniciados. Tus notas se conservaron." }); }
  };
  return <div className="actions"><Button variant="ghost" block onClick={click}>Reiniciar video y guía</Button></div>;
}
