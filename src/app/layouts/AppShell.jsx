import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useMatch, useNavigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";
import { useCourse } from "../../features/course/CourseProvider";
import { CourseSidebar } from "../../features/course/CourseSidebar";
import { CommandPalette } from "../palette/CommandPalette";
import { Breadcrumbs, PaletteButton, SaveStatus } from "./Topbar";
import { SECTIONS } from "./sections";
import { Icon } from "../../shared/ui/Icon";
import { Button, RoleBadge } from "../../shared/ui/components";
import { ThemeToggle } from "../../shared/theme/ThemeToggle";
import "./shell.css";
import "./topbar.css";

const typing = (el) => el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

/** Marco del aula autenticada: barra lateral por rol, barra superior (migas, guardado, búsqueda) y el contenido de cada página. */
export function AppShell() {
  const { user, logout } = useAuth();
  const { flush } = useCourse();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inCourse = !!useMatch({ path: "/aula/curso", end: false });
  const [open, setOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const aside = useRef(null), closeBtn = useRef(null), menuBtn = useRef(null), wasOpen = useRef(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  const exit = useCallback(async () => { await flush(); await logout(); navigate("/ingresar", { replace: true }); }, [flush, logout, navigate]);

  // Atajos globales: Ctrl/⌘ K abre la paleta; "/" también, si no se está escribiendo.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      else if (e.key === "/" && !typing(document.activeElement) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setPalette(true); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Menú móvil: enfoque al abrir, Escape para cerrar y foco atrapado dentro del menú.
  useEffect(() => {
    if (open) closeBtn.current?.focus();
    else if (wasOpen.current) menuBtn.current?.focus();
    wasOpen.current = open;
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key !== "Tab") return;
      const f = [...aside.current.querySelectorAll("a[href],button:not([disabled])")].filter((x) => x.offsetParent !== null);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="aula">
      <div className="app">
        <aside id="side" ref={aside} className={open ? "is-open" : ""} aria-label="Navegación"
          role={open ? "dialog" : undefined} aria-modal={open || undefined}>
          <Button ref={closeBtn} variant="ghost" className="sidebar-close" onClick={() => setOpen(false)}>Cerrar menú</Button>
          <div className="brand">
            <Icon name="shield" size={34} className="brand__icon" />
            <div><b>Pentesting Ético</b><small>Aula virtual</small></div>
          </div>
          <div className="usercard">
            <div className="usercard__who"><b>{user.name}</b><RoleBadge role={user.role} /></div>
            <div className="usercard__actions">
              <NavLink to="/aula/cuenta" className="btn btn--ghost btn--sm">Mi cuenta</NavLink>
              <Button variant="ghost" size="sm" icon="logout" onClick={exit}>Cerrar sesión</Button>
            </div>
          </div>
          <nav className="sections" aria-label="Secciones">
            {SECTIONS[user.role].map(([to, label, icon]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `section-link${isActive ? " is-active" : ""}`}>
                <Icon name={icon} size={18} /><span>{label}</span>
              </NavLink>
            ))}
          </nav>
          {inCourse && <CourseSidebar />}
        </aside>
        <main id="main">
          <div className="topbar">
            <button ref={menuBtn} type="button" className="btn btn--ghost btn--sm menu-toggle" aria-controls="side" aria-expanded={open} onClick={() => setOpen(true)}>
              <Icon name="menu" /> Menú
            </button>
            <Breadcrumbs />
            <div className="topbar__end"><SaveStatus /><PaletteButton onOpen={() => setPalette(true)} /><ThemeToggle /></div>
          </div>
          {/* El contenido entra con una transición corta cada vez que cambia la página (continuidad espacial). */}
          <div className="page" key={pathname}><Outlet /></div>
        </main>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} onLogout={exit} />
    </div>
  );
}
