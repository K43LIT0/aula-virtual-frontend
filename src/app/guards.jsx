import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./providers/AuthProvider";
import { Loading } from "../shared/ui/components";

/** Página de inicio de cada rol dentro del aula. */
export const homeFor = (role) => ({ estudiante: "/aula/inicio", docente: "/aula/estudiantes", administrativo: "/aula/usuarios" }[role] || "/aula/curso");

/** Exige sesión (y, opcionalmente, un rol). Los enlaces antiguos /aula?registro=1 y /aula?verificar=X se reubican aquí. */
export function RequireAuth({ roles, allowMustChange = false, children }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (user === undefined) return <div className="boot"><Loading /></div>;
  if (!user) {
    const q = new URLSearchParams(loc.search);
    if (q.get("verificar")) return <Navigate to={`/verificar/${encodeURIComponent(q.get("verificar"))}`} replace />;
    if (q.get("registro")) return <Navigate to="/registro" replace />;
    return <Navigate to="/ingresar" replace state={{ from: loc.pathname }} />;
  }
  if (user.mustChange && !allowMustChange) return <Navigate to="/cambiar-contrasena" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

/** Páginas para quien aún no ingresó (login, registro): si ya hay sesión, va directo al aula. */
export function PublicOnly({ children }) {
  const { user } = useAuth();
  if (user === undefined) return <div className="boot"><Loading /></div>;
  if (user) return <Navigate to={user.mustChange ? "/cambiar-contrasena" : homeFor(user.role)} replace />;
  return children;
}
