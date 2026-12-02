import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon";
import { Kbd } from "../../shared/ui/components";
import { useTheme } from "../../shared/theme/ThemeProvider";
import { useAuth } from "../providers/AuthProvider";
import { useCourse } from "../../features/course/CourseProvider";
import { currentClass } from "../../features/course/progressMath";
import { SECTIONS } from "../layouts/sections";
import "./palette.css";

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Paleta de comandos (Ctrl/⌘ + K): ir a cualquier página o clase escribiendo unas letras.
 * Es el acelerador para quien ya conoce el aula (heurística 7), sin quitarle nada a quien navega con el mouse.
 */
export function CommandPalette({ open, onClose, onLogout }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { classes, progress, canSave } = useCourse();
  const { theme, toggle } = useTheme();
  const dialog = useRef(null), input = useRef(null), list = useRef(null);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);

  const items = useMemo(() => {
    const go = (to) => () => navigate(to);
    return [
      ...SECTIONS[user.role].map(([to, label, icon]) => ({ group: "Ir a", label, icon, run: go(to) })),
      ...classes.filter((c) => !canSave || c.n <= currentClass(classes, progress)).map((c) => ({ group: "Clases", label: `Clase ${c.n} · ${c.titulo}`, icon: "play", run: go(`/aula/curso/${c.n}/video`) })),
      { group: "Acciones", label: `Cambiar a modo ${theme === "dark" ? "claro" : "oscuro"}`, icon: theme === "dark" ? "sun" : "moon", run: toggle },
      { group: "Acciones", label: "Ver atajos de teclado", icon: "help", run: go("/aula/ayuda#atajos") },
      { group: "Acciones", label: "Cerrar sesión", icon: "logout", run: onLogout },
    ];
  }, [user.role, classes, progress, canSave, theme, toggle, navigate, onLogout]);

  const shown = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return items.filter((it) => words.every((w) => norm(it.label).includes(w)));
  }, [items, q]);

  useEffect(() => {
    const d = dialog.current;
    if (open && d && !d.open) { setQ(""); setIdx(0); d.showModal(); input.current?.focus(); }
    if (!open && d?.open) d.close();
  }, [open]);

  useEffect(() => { setIdx(0); }, [q]);
  useEffect(() => { list.current?.querySelector(`[data-i="${idx}"]`)?.scrollIntoView({ block: "nearest" }); }, [idx]);

  const run = (it) => { onClose(); it.run(); };
  const key = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => (shown.length ? (i + 1) % shown.length : 0)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => (shown.length ? (i - 1 + shown.length) % shown.length : 0)); }
    else if (e.key === "Enter" && shown[idx]) { e.preventDefault(); run(shown[idx]); }
  };

  let lastGroup = null;
  return (
    <dialog ref={dialog} className="palette" aria-label="Buscar o ir a" onClose={onClose} onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <div className="palette__field">
        <Icon name="search" size={18} />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} placeholder="Escribe una página o una clase…"
          role="combobox" aria-expanded="true" aria-controls="pal-list" aria-activedescendant={shown[idx] ? `pal-${idx}` : undefined}
          aria-label="Buscar o ir a" autoComplete="off" spellCheck={false} />
        <Kbd>Esc</Kbd>
      </div>
      <ul id="pal-list" ref={list} role="listbox" className="palette__list">
        {shown.map((it, i) => {
          const head = it.group !== lastGroup; lastGroup = it.group;
          return (
            <li key={`${it.group}-${it.label}`} role="presentation">
              {head && <div className="palette__group" role="presentation">{it.group}</div>}
              <div id={`pal-${i}`} data-i={i} role="option" aria-selected={i === idx} className={`palette__item${i === idx ? " is-active" : ""}`}
                onMouseMove={() => setIdx(i)} onClick={() => run(it)}>
                <Icon name={it.icon} size={16} /><span>{it.label}</span>
              </div>
            </li>
          );
        })}
        {!shown.length && <li className="palette__none" role="presentation">Nada coincide con “{q}”. Prueba con otra palabra, por ejemplo “nmap” o “certificación”.</li>}
      </ul>
      <p className="palette__foot"><Kbd>↑</Kbd><Kbd>↓</Kbd> moverte · <Kbd>Enter</Kbd> abrir · <Kbd>Esc</Kbd> cerrar</p>
    </dialog>
  );
}
