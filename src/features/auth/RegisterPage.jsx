import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Field, PasswordStrength, passwordChecks } from "../../shared/ui/components";
import { useAuth } from "../../app/providers/AuthProvider";
import { AuthLayout } from "../../app/layouts/AuthLayout";

const USERNAME = /^[a-z0-9._-]{3,32}$/;

/** Reglas del formulario en un solo lugar: los mismos mensajes sirven en vivo y al enviar. */
const validate = (f) => ({
  name: f.name.trim().length < 2 ? "Escribe tu nombre completo." : "",
  username: USERNAME.test(f.username.trim().toLowerCase()) ? "" : "Usa 3 a 32 caracteres: minúsculas, números, punto, guion o guion bajo.",
  password: passwordChecks(f.password).every(([, ok]) => ok) ? "" : "La contraseña aún no cumple las reglas de abajo.",
  again: f.again && f.again !== f.password ? "Las contraseñas no coinciden." : !f.again ? "Repite la contraseña." : "",
  ethics: f.ethics ? "" : "Debes aceptar el compromiso para continuar.",
});

/** Registro de estudiantes. El servidor siempre crea cuentas de estudiante, sin importar lo que se envíe. */
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const form = useRef(null);
  const [f, setF] = useState({ name: "", username: "", password: "", again: "", ethics: false });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const errors = validate(f);
  const shown = (k) => (touched[k] ? errors[k] : "");

  const submit = async (e) => {
    e.preventDefault(); setError("");
    const bad = Object.keys(errors).filter((k) => errors[k]);
    if (bad.length) {
      setTouched({ name: 1, username: 1, password: 1, again: 1, ethics: 1 });
      // El foco va al primer campo con error: la persona ve qué corregir sin buscarlo.
      requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try { await register({ name: f.name, username: f.username, password: f.password, ethics: true }); navigate("/aula", { replace: true }); }
    catch (ex) { setError(ex.message); setBusy(false); }
  };

  return (
    <AuthLayout>
      <form ref={form} className="auth__form card" onSubmit={submit} noValidate>
        <h2>Crear mi cuenta</h2>
        <p className="subtitle">Las cuentas nuevas son de estudiante. Tu nota final decide si recibes certificado o constancia.</p>
        <Field label="Nombre completo" hint="Así aparecerá en tu certificado o constancia." error={shown("name")}>
          <input value={f.name} onChange={set("name")} onBlur={blur("name")} autoComplete="name" maxLength={80} required autoFocus />
        </Field>
        <Field label="Usuario" hint="Con este usuario ingresarás. No se puede cambiar después." error={shown("username")}>
          <input value={f.username} onChange={set("username")} onBlur={blur("username")} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={32} required />
        </Field>
        <Field label="Contraseña" error={shown("password")}>
          <input type="password" value={f.password} onChange={set("password")} onBlur={blur("password")} autoComplete="new-password" required />
        </Field>
        <PasswordStrength value={f.password} />
        <Field label="Repite la contraseña" error={shown("again")}>
          <input type="password" value={f.again} onChange={set("again")} onBlur={blur("again")} autoComplete="new-password" required />
        </Field>
        <label className="check check--top">
          <input type="checkbox" checked={f.ethics} aria-invalid={shown("ethics") ? true : undefined} onChange={(e) => { setF({ ...f, ethics: e.target.checked }); blur("ethics")(); }} />
          <span>Me comprometo a practicar solo en mi laboratorio aislado y con autorización por escrito.</span>
        </label>
        {shown("ethics") && <p className="field__error" aria-live="polite">{shown("ethics")}</p>}
        {error && <Alert tone="bad">{error}</Alert>}
        <Button type="submit" block busy={busy}>{busy ? "Creando cuenta…" : "Crear mi cuenta"}</Button>
        <div className="auth__switch"><span>¿Ya tienes cuenta?</span> <Link className="link" to="/ingresar">Ingresar</Link></div>
      </form>
    </AuthLayout>
  );
}
