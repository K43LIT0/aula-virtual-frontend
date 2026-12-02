import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { get } from "../../shared/api/client";
import { Alert, Button, Field } from "../../shared/ui/components";
import { useAuth } from "../../app/providers/AuthProvider";
import { homeFor } from "../../app/guards";
import { AuthLayout } from "../../app/layouts/AuthLayout";

export default function LoginPage() {
  const { login, notice, offline } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [canRegister, setCanRegister] = useState(false);

  useEffect(() => { get("/api/auth/config").then((c) => setCanRegister(!!c.registration)).catch(() => {}); }, []);

  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (!f.username.trim() || !f.password) { setError("Escribe tu usuario y contraseña."); return; }
    setBusy(true);
    try { const u = await login(f.username, f.password); navigate(u.mustChange ? "/cambiar-contrasena" : homeFor(u.role), { replace: true }); }
    catch (ex) { setError(ex.message); setF({ ...f, password: "" }); setBusy(false); }
  };

  return (
    <AuthLayout>
      <form className="auth__form card" onSubmit={submit} noValidate>
        <h2>Ingresar</h2>
        {notice && <Alert tone="warn">{notice}</Alert>}
        {offline && <Alert tone="bad">No se pudo contactar al servidor. Inicia el backend con npm start y recarga la página.</Alert>}
        <Field label="Usuario"><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus /></Field>
        <Field label="Contraseña"><input type={show ? "text" : "password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required /></Field>
        <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Mostrar contraseña</label>
        <div className="form-error" role="alert">{error}</div>
        <Button type="submit" block busy={busy}>{busy ? "Ingresando…" : "Ingresar"}</Button>
        {canRegister && <div className="auth__switch"><span>¿Eres estudiante nuevo?</span> <Link className="link" to="/registro">Crear mi cuenta</Link></div>}
        <p className="hint">¿Olvidaste tu contraseña? Pide a administración que la restablezca.</p>
      </form>
    </AuthLayout>
  );
}
