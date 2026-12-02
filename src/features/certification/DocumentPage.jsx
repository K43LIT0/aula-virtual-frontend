import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { post } from "../../shared/api/client";
import { useAsync } from "../../shared/hooks/useAsync";
import { Button, ErrorRetry, SkeletonRows } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { useAuth } from "../../app/providers/AuthProvider";
import { useToast } from "../../shared/feedback/FeedbackProvider";
import { saveCertificate } from "./saveCertificate";
import { versionTag } from "../../shared/lib/docVersion";
import { Certificate } from "./Certificate";
import "./certification.css";

/** El documento del estudiante. Al abrirlo se emite (o se actualiza) y se guarda en su dispositivo como imagen horizontal. */
export default function DocumentPage() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => post("/api/certificate"));
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  if (loading) return <div className="card"><SkeletonRows rows={4} label="Preparando tu documento" /></div>;
  if (error) {
    return error.status === 409
      ? <Navigate to="/aula/certificacion" replace />
      : <><div className="doc-actions"><Link className="btn btn--ghost btn--sm" to="/aula/certificacion"><Icon name="arrow-left" size={14} /> Volver</Link></div><ErrorRetry error={error} onRetry={reload} /></>;
  }
  const { record, final } = data;
  const verifyUrl = `${location.origin}/verificar/${record.code}`;
  // El texto del documento muestra la dirección limpia; el QR lleva además la versión, para avisar si el documento queda desactualizado.
  const doc = { name: user.name, type: record.type, nota: record.nota, min: final.min, issuedAt: record.issuedAt, code: record.code, verifyUrl, qrUrl: `${verifyUrl}?e=${versionTag(record.issuedAt)}` };
  const label = record.type === "certificado" ? "certificado" : "constancia";
  const save = async () => {
    setSaving(true);
    try { const file = await saveCertificate(doc); toast({ tone: "ok", text: `Guardado en tu dispositivo: ${file}` }); }
    catch { toast({ tone: "bad", text: `No se pudo guardar el ${label}. Inténtalo de nuevo.` }); }
    finally { setSaving(false); }
  };
  return (
    <>
      <div className="doc-actions">
        <Link className="btn btn--ghost btn--sm" to="/aula/certificacion"><Icon name="arrow-left" size={14} /> Volver</Link>
        <Button icon="download" busy={saving} onClick={save}>Guardar {label}</Button>
      </div>
      <Certificate {...doc} />
    </>
  );
}
