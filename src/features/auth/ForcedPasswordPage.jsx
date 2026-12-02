import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../app/providers/AuthProvider";
import { homeFor } from "../../app/guards";
import { AuthLayout } from "../../app/layouts/AuthLayout";
import { PasswordForm } from "./PasswordForm";

/** Primer ingreso con contraseña temporal (alta o restablecimiento): hay que crear una propia antes de continuar. */
export default function ForcedPasswordPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (user && !user.mustChange) return <Navigate to={homeFor(user.role)} replace />;
  return (
    <AuthLayout>
      <div className="auth__form card">
        <h2>Crea tu contraseña</h2>
        <p className="subtitle">Hola, {user?.name}. Por seguridad, cambia la contraseña temporal antes de continuar.</p>
        <PasswordForm forced onDone={() => navigate("/aula", { replace: true })} onCancel={async () => { await logout(); navigate("/ingresar", { replace: true }); }} />
      </div>
    </AuthLayout>
  );
}
