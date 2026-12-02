import { Chip, Button } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { useCourse } from "./CourseProvider";

export function VideoTab({ cls, s, onNext }) {
  const { updateClass } = useCourse();
  const markSeen = () => updateClass(cls.n, { video: true });
  return (
    <>
      <div className="video">
        {cls.video
          ? <video controls preload="metadata" src={cls.video} onEnded={markSeen} />
          : <div className="video-empty"><div><b>Video en producción</b><br />El video de esta clase estará disponible pronto. Mientras tanto, puedes avanzar con la guía.</div></div>}
      </div>
      <div className="actions">
        <Chip tone={s.video ? "ok" : ""} icon={s.video ? "check" : undefined}>{s.video ? "Video visto" : "Mira el video para empezar la clase"}</Chip>
        <Button onClick={() => { markSeen(); onNext(); }}>{s.video ? "Ir a la guía" : "Marcar como visto y continuar"} <Icon name="arrow-right" size={16} /></Button>
      </div>
      <div className="card mt-4">
        <h2>Plan de la clase (60 min)</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Minutos</th><th>Actividad</th></tr></thead>
            <tbody>{cls.agenda.map((a, i) => <tr key={i}><td>{a[0]}</td><td>{a[1]}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </>
  );
}
