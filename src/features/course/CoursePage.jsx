import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon";
import { Alert, ErrorRetry, PageHeader, Skeleton, roleLabel } from "../../shared/ui/components";
import { useAuth } from "../../app/providers/AuthProvider";
import { useCourse } from "./CourseProvider";
import { useToast } from "../../shared/feedback/FeedbackProvider";
import { VideoTab } from "./VideoTab";
import { GuideTab } from "./GuideTab";
import { QuizTab } from "./QuizTab";
import { currentClass, quizDone } from "./progressMath";
import "./course.css";
import "./quiz.css";

const TABS = [["video", "Video"], ["guia", "Guía de laboratorio"], ["quiz", "Quiz"]];
const typing = (el) => el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

/** Una clase del curso: video, guía de laboratorio y desafío. La clase y la pestaña viven en la URL. */
export default function CoursePage() {
  const { user } = useAuth();
  const { classes, modules, progress, canSave, error, setLast } = useCourse();
  const { clase, pestana } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const n = Number(clase);
  const idx = classes.findIndex((c) => c.n === n);
  const cls = classes[idx];
  const prev = classes[idx - 1], next = classes[idx + 1];
  const tab = TABS.some(([k]) => k === pestana) ? pestana : "video";
  // Secuencia: el estudiante solo entra a las clases hasta la primera sin aprobar. Docentes y administración ven todo.
  const cur = canSave && classes.length ? currentClass(classes, progress) : Infinity;
  const locked = !!cls && cls.n > cur;
  const lockedNext = !!next && next.n > cur;

  useEffect(() => { if (cls && canSave && !locked) setLast(cls.n); }, [cls, canSave, locked, setLast]);
  useEffect(() => {
    if (locked) toast({ tone: "info", text: `Aprueba el desafío de la clase ${cur} para abrir la clase ${cls.n}.` });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked, cls?.n]);

  // Atajos (heurística 7): [ y ] cambian de clase; 1, 2 y 3 de pestaña (salvo durante un desafío, donde 1–4 responden).
  useEffect(() => {
    if (!cls) return;
    const on = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(document.activeElement) || document.querySelector("dialog[open]")) return;
      if (e.key === "]" && next && !lockedNext) navigate(`/aula/curso/${next.n}/video`);
      else if (e.key === "[" && prev) navigate(`/aula/curso/${prev.n}/video`);
      else if (["1", "2", "3"].includes(e.key) && !document.querySelector(".quiz-timer")) navigate(`/aula/curso/${cls.n}/${TABS[+e.key - 1][0]}`);
    };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, [cls, prev, next, lockedNext, navigate]);

  if (error) return <ErrorRetry error={error} onRetry={() => location.reload()} />;
  if (!classes.length) return <div role="status" aria-busy="true" aria-label="Cargando la clase"><Skeleton h={36} w="60%" /><div style={{ height: 12 }} /><Skeleton h={18} w="85%" /><div style={{ height: 24 }} /><Skeleton h={320} /></div>;
  if (locked) return <Navigate to={`/aula/curso/${cur}/video`} replace />;
  if (!cls || pestana !== tab) {
    const target = cls ? cls.n : Math.min(Math.max(progress.last || 1, 1), classes.length);
    return <Navigate to={`/aula/curso/${target}/${cls ? tab : "video"}`} replace />;
  }

  const s = progress.c[cls.n] || { video: false, pasos: [], quiz: null };
  const done = { video: s.video, guia: s.pasos.length === cls.pasos.length, quiz: quizDone(s) };
  const go = (k) => navigate(`/aula/curso/${cls.n}/${k}`);

  // Flechas, Inicio y Fin cambian de pestaña, como en cualquier lista de pestañas accesible.
  const onKey = (e, i) => {
    let to = null;
    if (e.key === "ArrowRight") to = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") to = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = TABS.length - 1;
    if (to == null) return;
    e.preventDefault(); go(TABS[to][0]);
    requestAnimationFrame(() => document.getElementById(`tab-${TABS[to][0]}`)?.focus());
  };

  return (
    <>
      {!canSave && <Alert tone="info">Vista previa del curso. Tu avance como {roleLabel(user.role).toLowerCase()} no se guarda.</Alert>}
      <PageHeader title={cls.titulo} meta={`${modules[cls.modulo]} · Clase ${cls.n} de ${classes.length}`} subtitle={cls.objetivo} />
      <div className="tabs" role="tablist" aria-label="Secciones de la clase">
        {TABS.map(([k, label], i) => (
          <button key={k} role="tab" id={`tab-${k}`} aria-controls="pane" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1}
            className={`tab${tab === k ? " is-active" : ""}`} onClick={() => go(k)} onKeyDown={(e) => onKey(e, i)} aria-keyshortcuts={String(i + 1)}>
            <span className="tab__n">{i + 1}</span>{label}
            {done[k] && <><Icon name="check" size={14} className="tab__ck" /><span className="sr-only"> (completado)</span></>}
          </button>
        ))}
      </div>
      <section id="pane" className="tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0}>
        {tab === "video" && <VideoTab key={cls.n} cls={cls} s={s} onNext={() => go("guia")} />}
        {tab === "guia" && <GuideTab key={cls.n} cls={cls} s={s} onNext={() => go("quiz")} />}
        {tab === "quiz" && <QuizTab key={cls.n} cls={cls} s={s} />}
      </section>

      <nav className="class-nav" aria-label="Cambiar de clase">
        {prev ? <Link className="class-nav__link" to={`/aula/curso/${prev.n}/video`}><Icon name="arrow-left" size={18} /><span><small>Clase anterior</small>{prev.titulo}</span></Link> : <span />}
        {next && (lockedNext
          ? <span className="class-nav__link class-nav__link--next is-locked" aria-disabled="true"><span><small>Clase siguiente · bloqueada</small>{next.titulo}<small className="class-nav__hint">Aprueba el desafío de esta clase para abrirla</small></span><Icon name="lock" size={18} /></span>
          : <Link className="class-nav__link class-nav__link--next" to={`/aula/curso/${next.n}/video`}><span><small>Clase siguiente</small>{next.titulo}</span><Icon name="arrow-right" size={18} /></Link>)}
      </nav>
    </>
  );
}
