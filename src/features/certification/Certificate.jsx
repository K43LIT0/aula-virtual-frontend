import { Icon } from "../../shared/ui/Icon";
import { QrCode } from "../../shared/ui/QrCode";
import { longDate, notaText } from "../../shared/lib/format";
import "./doc.css";

/** El documento: certificado de aprobación o constancia de participación. También se usa como ejemplo en el landing. */
export function Certificate({ name, type, nota, min, issuedAt, code, verifyUrl, qrUrl, sample }) {
  const cert = type === "certificado";
  const title = cert ? "Certificado de aprobación" : "Constancia de participación";
  return (
    <article className="doc" aria-label={sample ? `Ejemplo de ${title.toLowerCase()}` : title}>
      <div className="doc__frame">
        <Icon name="shield" size={400} className="doc__mark" />
        {["tl", "tr", "bl", "br"].map((c) => <i key={c} className={`doc__corner doc__corner--${c}`} aria-hidden="true" />)}
        <div className="doc__brand"><Icon name="shield" size={28} /><span>Aula Virtual · Pentesting Ético</span></div>
        <p className="doc__title" role="heading" aria-level={2}>{title}</p>
        <div className="doc__divider" aria-hidden="true"><i /></div>
        <p className="doc__lead">{cert ? "Se otorga a" : "Se deja constancia de que"}</p>
        <p className="doc__name">{name}</p>
        <p className="doc__text">
          {cert
            ? <>por haber aprobado el curso <b>Pentesting Ético</b> (4 módulos, 20 clases) con una nota final de <b>{notaText(nota)}</b> sobre 20, siendo {min} la nota mínima aprobatoria.</>
            : <>participó en el curso <b>Pentesting Ético</b> (4 módulos, 20 clases) y obtuvo una nota final de <b>{notaText(nota)}</b> sobre 20. No alcanzó la nota mínima aprobatoria de {min}, por lo que recibe esta constancia de participación.</>}
        </p>
        <div className={`doc__seal${cert ? " doc__seal--ok" : ""}`} aria-hidden="true"><Icon name="award" size={28} /><span>{cert ? "Aprobado" : "Participó"}</span></div>
        <div className="doc__foot">
          <div><span>Fecha de emisión</span><b>{sample ? "Día de mes de año" : longDate(issuedAt)}</b></div>
          <div><span>Código de verificación</span><b className="doc__code">{code}</b></div>
          <div className="doc__verify"><span>Verifica la autenticidad en</span><b>{verifyUrl}</b></div>
          <div className="doc__qr">
            <QrCode text={sample ? `${location.origin}/verificar` : qrUrl || verifyUrl} label={sample ? "Código QR de ejemplo" : `Código QR que lleva a ${verifyUrl}`} />
            <span>Escanea para verificar</span>
          </div>
        </div>
      </div>
    </article>
  );
}
