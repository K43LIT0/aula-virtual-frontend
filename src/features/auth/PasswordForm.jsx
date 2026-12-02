import { useState } from "react";
import { Alert, Button, Field, PasswordStrength, passwordChecks } from "../../shared/ui/components";
import { useAuth } from "../../app/providers/AuthProvider";
import { useToast } from "../../shared/feedback/FeedbackProvider";

/** Cambio de contraseña. `forced` es el cambio obligatorio del primer ingreso (la contraseña actual es la temporal). */
export function PasswordForm({ forced, onDone, onCancel }) {
  const { changePassword } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ current: "", next: "", again: "" });
  const [touched, setTouched] = useState({});
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const type = show ? "text" : "password";

  const errors = {
    current: f.current ? "" : "Escribe tu contraseña actual.",
    next: passwordChecks(f.next).every(([, ok]) => ok) ? (f.next === f.current ? "La nueva debe ser distinta de la actual." : "") : "La contraseña aún no cumple las reglas de abajo.",
    again: f.again && f.again === f.next ? "" : f.again ? "Las contraseñas no coinciden." : "Repite la nueva contraseña.",
  };
  const shown = (k) => (touched[k] ? errors[k] : "");

  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (Object.values(errors).some(Boolean)) { setTouched({ current: 1, next: 1, again: 1 }); return; }
    setBusy(true);
    try { await changePassword(f.current, f.next); setF({ current: "", next: "", again: "" }); setTouched({}); toast({ text: "Contraseña actualizada." }); onDone?.(); }
    catch (ex) { setError(ex.message); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} noValidate>
      <Field label={forced ? "Contraseña temporal" : "Contraseña actual"} error={shown("current")}>
        <input type={type} value={f.current} onChange={set("current")} onBlur={blur("current")} autoComplete="current-password" required autoFocus />
      </Field>
      <Field label="Nueva contraseña" error={shown("next")}>
        <input type={type} value={f.next} onChange={set("next")} onBlur={blur("next")} autoComplete="new-password" required />
      </Field>
      <PasswordStrength value={f.next} />
      <Field label="Repite la nueva contraseña" error={shown("again")}>
        <input type={type} value={f.again} onChange={set("again")} onBlur={blur("again")} autoComplete="new-password" required />
      </Field>
      <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Mostrar contraseñas</label>
      {error && <Alert tone="bad">{error}</Alert>}
      <div className="actions">
        <Button type="submit" busy={busy}>Guardar contraseña</Button>
        {forced && <Button variant="ghost" onClick={onCancel}>Cerrar sesión</Button>}
      </div>
    </form>
  );
}
