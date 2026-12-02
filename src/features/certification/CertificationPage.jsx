import { useNavigate } from "react-router-dom";
import { get } from "../../shared/api/client";
import { useAsync } from "../../shared/hooks/useAsync";
import { Alert, Button, ErrorRetry, Meter, PageHeader, SkeletonRows } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { notaText } from "../../shared/lib/format";
import { useCourse } from "../course/CourseProvider";
import { currentClass } from "../course/progressMath";
import "./certification.css";

/** Cuánto falta para la certificación, y acceso al documento cuando ya se rindieron los 20 quizzes. */
export default function CertificationPage() {
  const navigate = useNavigate();
  const { classes, progress } = useCourse();
  const { data, error, loading, reload } = useAsync(() => get("/api/certificate"));

  if (loading) return <><PageHeader title="Mi certificación" /><div className="card"><SkeletonRows rows={3} label="Cargando tu certificación" /></div></>;
  if (error) return <><PageHeader title="Mi certificación" /><ErrorRetry error={error} onRetry={reload} /></>;

  const f = data.final;
  const pass = f.finished && f.nota >= f.min;
  // El curso es secuencial: solo se puede rendir el desafío de la clase en la que vas, así que solo ella aparece como pendiente.
  const pending = classes.some((c) => (progress.c[c.n] || {}).quiz == null) ? [currentClass(classes, progress)] : [];
  const weakest = classes.map((c) => ({ n: c.n, q: (progress.c[c.n] || {}).quiz })).filter((x) => x.q != null && x.q < 100).sort((a, b) => a.q - b.q).slice(0, 5);
  const goQuiz = (n) => navigate(`/aula/curso/${n}/quiz`);

  return (
    <>
      <PageHeader title="Mi certificación"
        subtitle={`Para certificarte necesitas una nota final de ${f.min} o más sobre 20. Tu nota es el promedio de los quizzes de las ${f.total} clases (cuenta tu mejor resultado en cada una). Con menos de ${f.min} recibes una constancia de participación.`} />
      <div className="card">
        <dl className="facts">
          <div><dt>Clases evaluadas</dt><dd className="num-inline">{f.answered} / {f.total}</dd></div>
          <div><dt>{f.finished ? "Nota final" : "Promedio actual"}</dt><dd className="num-inline">{notaText(f.finished ? f.nota : f.average)} / 20</dd></div>
          <div><dt>Nota mínima</dt><dd className="num-inline">{f.min} / 20</dd></div>
        </dl>
        <Meter wide max={f.total} value={f.answered} label="Clases evaluadas" />
      </div>

      {!f.finished ? (
        <>
          <Alert tone="info">Te faltan <b>{f.total - f.answered}</b> {f.total - f.answered === 1 ? "clase" : "clases"} por evaluar. Cuando rindas el quiz de las {f.total}, aquí aparecerá tu documento.</Alert>
          <h2 className="mt-6">Tu siguiente desafío</h2>
          <div className="chips">{pending.map((n) => <button key={n} type="button" className="chip chip--btn" onClick={() => goQuiz(n)}>Clase {n}</button>)}</div>
        </>
      ) : (
        <>
          <Alert tone={pass ? "ok" : "warn"}>
            {pass
              ? <><b>¡Aprobaste el curso!</b> Tu nota final es <b>{notaText(f.nota)}</b> sobre 20, por encima de la mínima ({f.min}). Obtienes tu <b>certificado de aprobación</b>.</>
              : <>Tu nota final es <b>{notaText(f.nota)}</b> sobre 20 y la mínima aprobatoria es {f.min}. Obtienes una <b>constancia de participación</b>. Puedes mejorar tu nota repitiendo quizzes: cuenta tu mejor resultado de cada clase, y si llegas a {f.min} recibirás el certificado.</>}
          </Alert>
          <div className="actions"><Button variant="accent" onClick={() => navigate("/aula/certificacion/documento")}><Icon name="award" size={18} /> Ver {pass ? "mi certificado" : "mi constancia"}</Button></div>
          {!pass && weakest.length > 0 && (
            <>
              <h2 className="mt-6">Clases donde más puedes subir</h2>
              <div className="chips">{weakest.map((w) => <button key={w.n} type="button" className="chip chip--btn" onClick={() => goQuiz(w.n)}>Clase {w.n} · {w.q}%</button>)}</div>
            </>
          )}
        </>
      )}
    </>
  );
}
