import { useState } from "react";
import { Link } from "react-router-dom";
import { get } from "../../shared/api/client";
import { useAsync } from "../../shared/hooks/useAsync";
import { Chip, CopyButton, EmptyState, ErrorRetry, Field, Meter, PageHeader, SkeletonRows } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { notaText } from "../../shared/lib/format";
import "../../shared/ui/data.css";

export const NotaCell = ({ f }) => f.finished
  ? <><b className="num-inline">{notaText(f.nota)}</b> {f.type === "certificado" ? <Chip tone="ok">Certificado</Chip> : <Chip>Constancia</Chip>}</>
  : <span className="muted">En curso ({f.answered}/{f.total})</span>;

/** Docentes y administrativos: avance de todos los estudiantes. */
export default function StudentsPage() {
  const { data: list, error, loading, reload } = useAsync(() => get("/api/students"));
  const [q, setQ] = useState("");

  if (loading) return <><PageHeader title="Estudiantes" subtitle="Cargando estudiantes…" /><div className="card card--flush"><SkeletonRows rows={5} label="Cargando estudiantes" /></div></>;
  if (error) return <><PageHeader title="Estudiantes" /><ErrorRetry error={error} onRetry={reload} /></>;

  const total = list.length;
  const avg = total ? Math.round(list.reduce((a, s) => a + s.summary.pct, 0) / total) : 0;
  const idle = list.filter((s) => s.summary.pct === 0 && s.active).length;
  const term = q.trim().toLowerCase();
  const rows = list.filter((s) => !term || s.name.toLowerCase().includes(term) || s.username.includes(term));

  return (
    <>
      <PageHeader title="Estudiantes"
        subtitle={total ? `${total} ${total === 1 ? "estudiante" : "estudiantes"} · avance promedio del ${avg}%${idle ? ` · ${idle} sin actividad` : ""}` : "Aún no hay estudiantes registrados."} />
      {total > 0 && (
        <div className="toolbar">
          <Field label="Buscar estudiante" grow><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o usuario" autoComplete="off" /></Field>
        </div>
      )}
      <div className="card card--flush">
        <div className="table-wrap">
          <table className="data stack">
            <thead><tr><th scope="col">Estudiante</th><th scope="col">Avance</th><th scope="col" className="num">Aprobadas</th><th scope="col">Nota final</th><th scope="col">Estado</th><th scope="col"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody>
              {rows.length ? rows.map((s) => (
                <tr key={s.id}>
                  <td data-label="Estudiante"><b>{s.name}</b><div className="muted">{s.username}</div></td>
                  <td data-label="Avance"><div className="meter-cell"><Meter value={s.summary.pct} label={`Avance de ${s.name}`} /><span className="num">{s.summary.pct}%</span></div></td>
                  <td className="num" data-label="Aprobadas">{s.summary.completed}/{s.summary.total}</td>
                  <td data-label="Nota final"><NotaCell f={s.final} /></td>
                  <td data-label="Estado">{s.active ? <Chip tone="ok">Activo</Chip> : <Chip tone="bad">Desactivado</Chip>}</td>
                  <td className="row-actions">
                    <Link className="btn btn--ghost btn--sm" to={`/aula/estudiantes/${s.id}`}>Detalle <Icon name="arrow-right" size={14} /><span className="sr-only"> de {s.name}</span></Link>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="6">
                  {term
                    ? <EmptyState icon="search" title="Ningún estudiante coincide" action={<button type="button" className="btn btn--ghost btn--sm" onClick={() => setQ("")}>Quitar la búsqueda</button>}>Prueba con otro nombre o usuario.</EmptyState>
                    : <EmptyState icon="users" title="Aún no hay estudiantes" action={<CopyButton text={`${location.origin}/registro`}>Copiar enlace de registro</CopyButton>}>Los estudiantes se registran solos desde el enlace de registro. Compártelo y aparecerán aquí con su avance.</EmptyState>}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
