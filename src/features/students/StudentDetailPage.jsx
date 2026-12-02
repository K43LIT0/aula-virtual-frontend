import { Link, useParams } from "react-router-dom";
import { get } from "../../shared/api/client";
import { useAsync } from "../../shared/hooks/useAsync";
import { Chip, ErrorAlert, Loading, Meter, PageHeader } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { notaText } from "../../shared/lib/format";
import "../../shared/ui/data.css";

/** Detalle de un estudiante: video, pasos, quiz y avance de cada clase. */
export default function StudentDetailPage() {
  const { id } = useParams();
  const { data: d, error, loading } = useAsync(() => get(`/api/students/${encodeURIComponent(id)}`), [id]);
  const back = <Link className="btn btn--ghost btn--sm back" to="/aula/estudiantes"><Icon name="arrow-left" size={14} /> Volver a estudiantes</Link>;

  if (loading) return <>{back}<Loading /></>;
  if (error) return <>{back}<ErrorAlert error={error} /></>;

  const f = d.final;
  const grade = f.finished ? `nota final ${notaText(f.nota)}/20 (${f.type === "certificado" ? "certificado" : "constancia"})` : `${f.answered}/${f.total} quizzes rendidos`;
  return (
    <>
      {back}
      <PageHeader title={d.user.name} subtitle={`${d.user.username} · ${d.summary.pct}% de avance · ${d.summary.completed}/${d.summary.total} clases aprobadas · ${grade}`} />
      <div className="card card--flush">
        <div className="table-wrap">
          <table className="data stack">
            <thead><tr><th scope="col">Clase</th><th scope="col">Video</th><th scope="col" className="num">Pasos</th><th scope="col" className="num">Quiz</th><th scope="col">Avance</th></tr></thead>
            <tbody>
              {d.classes.map((c) => (
                <tr key={c.n}>
                  <td data-label="Clase"><span className="muted">{c.n}.</span> {c.titulo}</td>
                  <td data-label="Video">{c.video ? <Chip tone="ok" icon="check">Visto</Chip> : <span className="muted">Pendiente</span>}</td>
                  <td className="num" data-label="Pasos">{c.pasos}/{c.totalPasos}</td>
                  <td className="num" data-label="Quiz">{c.quiz == null ? <span className="muted">—</span> : <span className={c.quiz >= 60 ? "ok-text" : "bad-text"}>{c.quiz}%</span>}</td>
                  <td data-label="Avance"><div className="meter-cell"><Meter value={c.pct} label={`Avance en la clase ${c.n}`} /><span className="num">{c.pct}%</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
