import { useMemo, useState } from "react";
import { del, get, patch, post } from "../../shared/api/client";
import { useAsync } from "../../shared/hooks/useAsync";
import { Alert, Button, Chip, CopyButton, EmptyState, ErrorRetry, Field, PageHeader, SkeletonRows, roleLabel, roleOptions } from "../../shared/ui/components";
import { Icon } from "../../shared/ui/Icon";
import { shortDate } from "../../shared/lib/format";
import { useConfirm, useToast } from "../../shared/feedback/FeedbackProvider";
import { useAuth } from "../../app/providers/AuthProvider";
import "../../shared/ui/data.css";

const USERNAME = /^[a-z0-9._-]{3,32}$/;

/** Administración: crear usuarios, cambiar roles, activar o desactivar cuentas, restablecer claves y eliminar. */
export default function UsersPage() {
  const { user: me } = useAuth();
  const toast = useToast(), confirm = useConfirm();
  const { data: list, error, loading, reload } = useAsync(() => get("/api/users"));
  const [secret, setSecret] = useState(null); // contraseña temporal que se muestra una sola vez
  const [filter, setFilter] = useState({ q: "", role: "" });

  const counts = useMemo(() => (list || []).reduce((a, u) => ({ ...a, [u.role]: (a[u.role] || 0) + 1 }), {}), [list]);

  if (loading && !list) return <><PageHeader title="Usuarios" subtitle="Cargando usuarios…" /><div className="card card--flush"><SkeletonRows rows={5} label="Cargando usuarios" /></div></>;
  if (error && !list) return <><PageHeader title="Usuarios" /><ErrorRetry error={error} onRetry={reload} /></>;

  const run = async (fn) => { try { await fn(); } catch (e) { toast({ tone: "bad", text: e.message }); } };
  const term = filter.q.trim().toLowerCase();
  const rows = list.filter((u) => (!filter.role || u.role === filter.role) && (!term || u.name.toLowerCase().includes(term) || u.username.includes(term)));

  // Cambios reversibles → aviso con "Deshacer" (heurística 3). Lo irreversible pide confirmación antes.
  const setRole = (u, role) => run(async () => {
    const before = u.role;
    await patch(`/api/users/${u.id}`, { role }); reload();
    toast({ text: `${u.name} ahora es ${roleLabel(role).toLowerCase()}. Si tenía una sesión abierta, se cerró.`, action: { label: "Deshacer", onClick: () => run(async () => { await patch(`/api/users/${u.id}`, { role: before }); reload(); }) } });
  });
  const toggle = (u) => run(async () => {
    await patch(`/api/users/${u.id}`, { active: !u.active }); reload();
    toast({ text: `${u.name} quedó ${u.active ? "desactivado: ya no puede ingresar" : "activo"}.`, action: { label: "Deshacer", onClick: () => run(async () => { await patch(`/api/users/${u.id}`, { active: u.active }); reload(); }) } });
  });
  const reset = (u) => run(async () => {
    const ok = await confirm({ title: `¿Restablecer la contraseña de ${u.name}?`, body: "Se cierra su sesión actual y recibirá una contraseña temporal que tendrá que cambiar al ingresar.", confirmLabel: "Restablecer", tone: "danger" });
    if (!ok) return;
    const r = await post(`/api/users/${u.id}/reset-password`);
    setSecret({ title: "Contraseña restablecida.", username: u.username, password: r.tempPassword }); reload();
  });
  const remove = (u) => run(async () => {
    const ok = await confirm({ title: `¿Eliminar a ${u.name}?`, body: "Se borran su cuenta, su progreso y su certificado. No se puede deshacer.", confirmLabel: "Eliminar para siempre", tone: "danger" });
    if (!ok) return;
    await del(`/api/users/${u.id}`); reload(); toast({ text: `${u.name} fue eliminado.` });
  });

  return (
    <>
      <PageHeader title="Usuarios" subtitle={`${counts.administrativo || 0} administrativos · ${counts.docente || 0} docentes · ${counts.estudiante || 0} estudiantes`} />

      {secret && (
        <Alert tone="warn" icon="key">
          <b>{secret.title}</b> Contraseña temporal de <b>{secret.username}</b>:
          <div className="secret"><code>{secret.password}</code><CopyButton text={secret.password} /></div>
          Cópiala ahora: no se volverá a mostrar. La persona deberá cambiarla al ingresar.
          <div className="actions"><Button size="sm" variant="ghost" onClick={() => setSecret(null)}>Ya la copié</Button></div>
        </Alert>
      )}

      <NewUserForm existing={list} onCreated={(r) => { setSecret({ title: "Usuario creado.", username: r.user.username, password: r.tempPassword }); toast({ text: `${r.user.name} fue creado como ${roleLabel(r.user.role).toLowerCase()}.` }); reload(); }} />

      <div className="toolbar">
        <Field label="Buscar" grow><input type="search" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} placeholder="Nombre o usuario" autoComplete="off" /></Field>
        <Field label="Rol">
          <select value={filter.role} onChange={(e) => setFilter({ ...filter, role: e.target.value })}>
            <option value="">Todos</option>
            {roleOptions.map((o) => <option key={o.value} value={o.value}>{o.label}s</option>)}
          </select>
        </Field>
      </div>

      <div className="card card--flush">
        <div className="table-wrap">
          <table className="data stack">
            <thead><tr><th scope="col">Usuario</th><th scope="col">Rol</th><th scope="col">Estado</th><th scope="col">Alta</th><th scope="col"><span className="sr-only">Acciones</span></th></tr></thead>
            <tbody>
              {rows.length ? rows.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <td data-label="Usuario"><b>{u.name}</b>{self && <> <Chip>Tú</Chip></>}<div className="muted">{u.username}</div></td>
                    <td data-label="Rol">
                      <select className="inline-select" aria-label={`Rol de ${u.name}`} value={u.role} disabled={self} title={self ? "No puedes cambiar tu propio rol" : undefined} onChange={(e) => setRole(u, e.target.value)}>
                        {roleOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </td>
                    <td data-label="Estado">{u.active ? <Chip tone="ok" icon="check">Activo</Chip> : <Chip tone="bad" icon="x">Desactivado</Chip>}{u.mustChange && <> <Chip>Cambio pendiente</Chip></>}</td>
                    <td className="muted" data-label="Alta">{shortDate(u.createdAt)}</td>
                    <td className="row-actions">
                      {!self && <>
                        <Button variant="ghost" size="sm" onClick={() => toggle(u)}>{u.active ? "Desactivar" : "Activar"}</Button>
                        <Button variant="ghost" size="sm" icon="key" onClick={() => reset(u)}>Restablecer clave</Button>
                        <Button variant="ghost" size="sm" className="btn--danger" aria-label={`Eliminar a ${u.name}`} title="Eliminar" onClick={() => remove(u)}><Icon name="trash" size={14} /></Button>
                      </>}
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan="5">
                  <EmptyState icon="search" title="Ningún usuario coincide" action={<Button variant="ghost" size="sm" onClick={() => setFilter({ q: "", role: "" })}>Quitar filtros</Button>}>
                    Prueba con otro nombre o muestra todos los roles.
                  </EmptyState>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function NewUserForm({ existing, onCreated }) {
  const [form, setForm] = useState({ name: "", username: "", role: "estudiante" });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  // Validación en vivo (heurística 5): el usuario repetido se detecta antes de enviar.
  const uname = form.username.trim().toLowerCase();
  const errors = {
    name: form.name.trim().length >= 2 ? "" : "Escribe el nombre completo.",
    username: !USERNAME.test(uname) ? "Usa 3 a 32 caracteres: minúsculas, números, punto, guion o guion bajo." : existing.some((u) => u.username === uname) ? "Ese usuario ya existe." : "",
  };
  const shown = (k) => (touched[k] ? errors[k] : "");

  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (errors.name || errors.username) { setTouched({ name: 1, username: 1 }); return; }
    setBusy(true);
    try { const r = await post("/api/users", form); setForm({ name: "", username: "", role: "estudiante" }); setTouched({}); onCreated(r); }
    catch (ex) { setError(ex.message); }
    setBusy(false);
  };

  return (
    <form className="card form-grid" onSubmit={submit} noValidate>
      <h2 className="form-grid__title">Nuevo usuario</h2>
      <Field label="Nombre completo" error={shown("name")}><input value={form.name} onChange={set("name")} onBlur={blur("name")} required maxLength={80} autoComplete="off" /></Field>
      <Field label="Usuario" hint={shown("username") ? undefined : "Minúsculas, números, punto o guion."} error={shown("username")}>
        <input value={form.username} onChange={set("username")} onBlur={blur("username")} required maxLength={32} autoComplete="off" autoCapitalize="none" spellCheck={false} />
      </Field>
      <Field label="Rol"><select value={form.role} onChange={set("role")}>{roleOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
      <div className="form-grid__action"><Button type="submit" busy={busy} icon="plus">Crear usuario</Button></div>
      {error && <div className="form-grid__error"><Alert tone="bad">{error}</Alert></div>}
    </form>
  );
}
