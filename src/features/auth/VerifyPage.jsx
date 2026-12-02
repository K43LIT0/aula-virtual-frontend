import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { get } from "../../shared/api/client";
import { useAsync } from "../../shared/hooks/useAsync";
import { Alert, Button, Field, LinkButton, Loading } from "../../shared/ui/components";
import { longDate, notaText } from "../../shared/lib/format";
import { AuthLayout } from "../../app/layouts/AuthLayout";
import { extractCode } from "./verifyCode";
import { compareVersion } from "../../shared/lib/docVersion";

/** Verificación pública de un certificado o constancia por su código. No exige sesión: se abre con /verificar o /verificar/CÓDIGO. */
export default function VerifyPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const tag = params.get("e"); // versión del documento escaneado (viene en su QR), si la trae
  const [text, setText] = useState(code || "");
  const [problem, setProblem] = useState("");
  const wanted = code ? extractCode(code) : null;
  const { data: d, error, loading } = useAsync(() => (wanted ? get(`/api/verify/${wanted}`) : Promise.resolve(null)), [wanted]);

  const submit = (e) => {
    e.preventDefault();
    const c = extractCode(text);
    if (!c) { setProblem("El código tiene la forma AV-XXXXX-XXXXX. Cópialo tal como aparece en el documento."); return; }
    let ver = null; try { ver = new URL(text.trim()).searchParams.get("e"); } catch { /* no era un enlace */ }
    setProblem(""); setText(c); navigate(`/verificar/${c}${ver ? `?e=${encodeURIComponent(ver)}` : ""}`);
  };

  const limited = error && error.status === 429;
  const version = d ? compareVersion(tag, d.issuedAt) : null; // "same" | "older" | "newer" | null (el documento no trae versión)
  return (
    <AuthLayout>
      <div className="auth__form card">
        <h2>Verificar documento</h2>
        <form onSubmit={submit} noValidate className="verify-form">
          <Field label="Código del documento" hint="Está al pie del certificado o la constancia. También puedes pegar el enlace de verificación." error={problem}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="AV-XXXXX-XXXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} autoFocus={!code} />
          </Field>
          <Button type="submit" busy={loading && !!wanted}>Verificar</Button>
        </form>
        {code && !wanted && <Alert tone="bad"><b>Ese código no tiene el formato correcto.</b> Debe verse como AV-XXXXX-XXXXX. Revisa que lo hayas copiado completo.</Alert>}
        {wanted && loading && <Loading text="Consultando…" />}
        {wanted && error && (limited
          ? <Alert tone="warn"><b>Demasiadas consultas.</b> Espera unos minutos e inténtalo de nuevo.</Alert>
          : <Alert tone="bad"><b>No se encontró este código.</b> Revisa que lo hayas escrito igual que en el documento. Si ya lo revisaste, el documento no es válido.</Alert>)}
        {d && (
          <>
            {version === "older" && <Alert tone="warn"><b>El código es válido, pero este documento es de una versión anterior.</b> Se actualizó el {longDate(d.issuedAt)}: ahora corresponde a {d.type === "certificado" ? "un certificado de aprobación" : "una constancia de participación"} con nota {notaText(d.nota)} / 20. Pide a la persona su documento más reciente.</Alert>}
            {version === "newer" && <Alert tone="bad"><b>El código existe, pero este documento no coincide con el registro.</b> No confíes en él: la versión que indica el documento no fue emitida por el Aula Virtual.</Alert>}
            {version !== "older" && version !== "newer" && <Alert tone="ok"><b>Documento auténtico.</b> Fue emitido por el Aula Virtual.</Alert>}
            <dl className="facts facts--stack">
              <div><dt>Tipo</dt><dd>{d.type === "certificado" ? "Certificado de aprobación" : "Constancia de participación"}</dd></div>
              <div><dt>Persona</dt><dd>{d.name}</dd></div>
              <div><dt>Curso</dt><dd>{d.course}</dd></div>
              <div><dt>Nota final</dt><dd className="num-inline">{notaText(d.nota)} / 20 (mínimo {d.min})</dd></div>
              <div><dt>{version === "older" ? "Última emisión" : "Emitido"}</dt><dd>{longDate(d.issuedAt)}</dd></div>
              <div><dt>Código</dt><dd className="doc__code">{wanted}</dd></div>
            </dl>
            <Alert tone="info"><b>Compara estos datos con el documento que tienes.</b> Si el nombre, el tipo o la nota no coinciden, no confíes en ese documento y pide a quien te lo entregó uno actualizado.</Alert>
          </>
        )}
        <div className="actions"><LinkButton to="/aula" variant="ghost">Ir al aula</LinkButton> <Link className="link" to="/">Inicio</Link></div>
      </div>
    </AuthLayout>
  );
}
