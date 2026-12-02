import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Chip, Kbd, PageHeader } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { useAuth } from "../../app/providers/AuthProvider";
import "./help.css";

/** Un tema de ayuda: se abre solo si la URL apunta a él (#atajos, #nota…), así se puede enlazar desde cualquier parte. */
function Topic({ id, title, children, open }) {
  const ref = useRef(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === `#${id}` && ref.current) { ref.current.open = true; ref.current.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }, [hash, id]);
  return (
    <details id={id} ref={ref} className="topic" open={open}>
      <summary><span>{title}</span></summary>
      <div className="topic__body">{children}</div>
    </details>
  );
}

const SHORTCUTS = [
  [["Ctrl", "K"], "Buscar o ir a cualquier página o clase (en Mac, ⌘ K)"],
  [["/"], "Lo mismo, si no estás escribiendo en un campo"],
  [["["], "Ir a la clase anterior"],
  [["]"], "Ir a la clase siguiente"],
  [["1"], "Abrir la pestaña Video (durante un desafío, 1 a 4 responden)"],
  [["2"], "Abrir la pestaña Guía de laboratorio"],
  [["3"], "Abrir la pestaña Quiz"],
  [["A", "B", "C", "D"], "Responder en el desafío (también 1, 2, 3 y 4)"],
  [["Esc"], "Cerrar la búsqueda, un diálogo o el menú"],
];

/** Ayuda dentro del aula: la persona puede resolver sola lo que necesite (heurística 10). */
export default function HelpPage() {
  const { user } = useAuth();
  const student = user.role === "estudiante", admin = user.role === "administrativo";
  return (
    <div className="help">
      <PageHeader title="Ayuda" subtitle="Todo lo que necesitas para moverte por el aula sin depender de nadie." />

      {student && (
        <>
          <Topic id="clase" title="Cómo avanzar en una clase" open>
            <ol className="how">
              <li><b>Mira el video.</b> Al terminarlo se marca solo; también puedes marcarlo tú.</li>
              <li><b>Haz la guía de laboratorio.</b> Pulsa <i>Terminé este paso</i> en cada paso. Se abre el siguiente.</li>
              <li><b>Rinde el desafío.</b> 10 preguntas, 20 segundos cada una y 3 vidas. La clase se aprueba con 60%.</li>
            </ol>
            <p>En <Link className="link" to="/aula/inicio">Inicio</Link> siempre ves cuál es tu siguiente paso.</p>
          </Topic>
          <Topic id="nota" title="Cómo se calcula tu nota">
            <p>Tu nota final es el <b>promedio de los 20 desafíos</b>, convertido a escala de 20. De cada clase cuenta tu <b>mejor resultado</b>, así que puedes repetir un desafío para subirla.</p>
            <ul>
              <li><b>13 o más:</b> recibes el certificado de aprobación.</li>
              <li><b>Menos de 13:</b> recibes una constancia de participación. Si después subes la nota, tu documento se actualiza.</li>
            </ul>
            <p>Mira cuánto llevas en <Link className="link" to="/aula/certificacion">Mi certificación</Link>.</p>
          </Topic>
        </>
      )}

      {!student && (
        <Topic id="rol" title={admin ? "Qué puedes hacer como administrativo" : "Qué puedes hacer como docente"} open>
          <ul>
            <li>Ver el avance de cada estudiante en <Link className="link" to="/aula/estudiantes">Estudiantes</Link>, con su nota final y su documento.</li>
            <li>Recorrer el curso en vista previa. Tu avance no se guarda y los desafíos solo los rinden los estudiantes.</li>
            {admin && <li>Crear cuentas, cambiar roles, activar o desactivar usuarios y restablecer contraseñas en <Link className="link" to="/aula/usuarios">Usuarios</Link>. Las contraseñas temporales se muestran una sola vez.</li>}
          </ul>
        </Topic>
      )}

      <Topic id="atajos" title="Atajos de teclado">
        <table className="shortcuts">
          <thead><tr><th scope="col">Teclas</th><th scope="col">Qué hacen</th></tr></thead>
          <tbody>{SHORTCUTS.map(([keys, what]) => <tr key={what}><td>{keys.map((k, i) => <span key={k}>{i > 0 && <span className="muted"> o </span>}<Kbd>{k}</Kbd></span>)}</td><td>{what}</td></tr>)}</tbody>
        </table>
        <p className="muted">Todo lo que se hace con atajos también se puede hacer con el mouse.</p>
      </Topic>

      <Topic id="iconos" title="Qué significan las marcas y los colores">
        <ul className="legend-list">
          <li><span className="swatch swatch--done"><Icon name="check" size={14} /></span> Hecho o aprobado.</li>
          <li><span className="swatch swatch--current" /> Tu siguiente paso.</li>
          <li><span className="swatch swatch--todo" /> Pendiente.</li>
          <li><Chip tone="ok">Activo</Chip> <Chip tone="bad">Desactivado</Chip> Estado de una cuenta.</li>
          <li><Icon name="heart" size={16} className="is-fill heart" /> Vidas del desafío: pierdes una por cada error y el desafío termina con 3.</li>
          <li><Icon name="flame" size={16} /> Racha: varios aciertos seguidos multiplican tus puntos.</li>
        </ul>
        <p>Los cuatro colores de la ruta son los módulos del curso: <span className="phase-dot" data-p="1" /> laboratorio, <span className="phase-dot" data-p="2" /> reconocimiento, <span className="phase-dot" data-p="3" /> explotación e <span className="phase-dot" data-p="4" /> informe. Nunca se usa solo el color para decirte algo: siempre va con texto o una forma.</p>
      </Topic>

      <Topic id="problemas" title="Si algo no funciona">
        <dl className="faq-list">
          <dt>Arriba dice “No se pudo guardar”</dt>
          <dd>Revisa tu conexión y pulsa <i>Reintentar</i>. Tu avance sigue en pantalla hasta que se guarde; no cierres la pestaña antes.</dd>
          <dt>El video no carga</dt>
          <dd>Recarga la página. Si sigue igual, pide a administración que revise que el archivo exista.</dd>
          <dt>Me pide iniciar sesión otra vez</dt>
          <dd>Por seguridad la sesión dura unas horas. Ingresa de nuevo: tu avance guardado no se pierde.</dd>
          <dt>Olvidé mi contraseña</dt>
          <dd>Pide a administración que la restablezca. Te dará una temporal y el sistema te pedirá crear una nueva.</dd>
          <dt>Salí del desafío a la mitad</dt>
          <dd>Ese intento no cuenta, pero tampoco te quita nada. Puedes empezarlo de nuevo cuando quieras.</dd>
        </dl>
      </Topic>
    </div>
  );
}
