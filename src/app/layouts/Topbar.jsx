import { Link, useLocation } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon";
import { Kbd } from "../../shared/ui/components";
import { useCourse } from "../../features/course/CourseProvider";

/** Migas de pan: dónde estoy y cómo volver (heurísticas 1 y 6). */
export function crumbsFor(pathname, { classes, modules }) {
  const [section, a, b] = pathname.replace(/^\/aula\/?/, "").split("/");
  switch (section) {
    case "inicio": return [{ label: "Inicio" }];
    case "curso": {
      const cls = classes.find((c) => String(c.n) === a);
      const out = [{ label: "Curso", to: "/aula/curso" }];
      if (cls) out.push({ label: (modules[cls.modulo] || "").replace(/^Módulo \d+ — /, "") }, { label: `Clase ${cls.n}` });
      return out;
    }
    case "certificacion": return b === "documento" || a === "documento" ? [{ label: "Mi certificación", to: "/aula/certificacion" }, { label: "Documento" }] : [{ label: "Mi certificación" }];
    case "estudiantes": return a ? [{ label: "Estudiantes", to: "/aula/estudiantes" }, { label: "Detalle" }] : [{ label: "Estudiantes" }];
    case "usuarios": return [{ label: "Usuarios" }];
    case "cuenta": return [{ label: "Mi cuenta" }];
    case "ayuda": return [{ label: "Ayuda" }];
    default: return [];
  }
}

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const { classes, modules } = useCourse();
  const items = crumbsFor(pathname, { classes, modules });
  if (!items.length) return null;
  return (
    <nav className="crumbs" aria-label="Ruta de navegación">
      <ol>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} aria-current={last ? "page" : undefined}>
              {c.to && !last ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
              {!last && <Icon name="chev" size={14} className="crumbs__sep" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Estado del guardado del progreso: nunca en silencio, y con salida si falla. */
export function SaveStatus() {
  const { canSave, saveState, retrySave } = useCourse();
  if (!canSave) return null;
  return (
    <span className={`save save--${saveState}`} role="status" aria-live="polite">
      {saveState === "saving" && <><span className="save__dot" aria-hidden="true" /> Guardando…</>}
      {saveState === "saved" && <><Icon name="check" size={14} /> Guardado</>}
      {saveState === "error" && <><Icon name="alert" size={14} /> No se pudo guardar <button type="button" className="link" onClick={retrySave}>Reintentar</button></>}
    </span>
  );
}

export function PaletteButton({ onOpen }) {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || "");
  return (
    <button type="button" className="btn btn--ghost btn--sm palette-btn" onClick={onOpen} aria-label="Buscar o ir a… (atajo Ctrl K)" aria-keyshortcuts="Control+K Meta+K">
      <Icon name="search" size={16} /><span className="palette-btn__text">Buscar o ir a…</span><Kbd>{mac ? "⌘ K" : "Ctrl K"}</Kbd>
    </button>
  );
}
