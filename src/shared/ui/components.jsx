// Componentes de interfaz compartidos. Estilos en ui.css.
import { cloneElement, forwardRef, isValidElement, useId, useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon";
import "./ui.css";

const cx = (...a) => a.filter(Boolean).join(" ");

/** variant: "" | "ghost" | "accent" | "danger" | "dark"  ·  size: "" | "sm" | "lg" */
export const Button = forwardRef(function Button({ variant = "", size = "", block, icon, busy, className, children, type = "button", ...rest }, ref) {
  return (
    <button ref={ref} type={type} aria-busy={busy || undefined} disabled={busy || rest.disabled}
      className={cx("btn", variant && `btn--${variant}`, size && `btn--${size}`, block && "btn--block", className)} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 14 : 16} />}
      {children}
    </button>
  );
});

/** Un enlace de react-router con aspecto de botón. */
export function LinkButton({ to, href, variant = "", size = "", block, icon, className, children, ...rest }) {
  const cls = cx("btn", variant && `btn--${variant}`, size && `btn--${size}`, block && "btn--block", className);
  const inner = <>{children}{icon && <Icon name={icon} size={16} />}</>;
  return href ? <a href={href} className={cls} {...rest}>{inner}</a> : <Link to={to} className={cls} {...rest}>{inner}</Link>;
}

/** tone: "ok" | "note" | "info" | "warn" | "bad" */
export function Alert({ tone = "info", icon, role, children, className }) {
  const icons = { ok: "check-circle", note: "info", info: "info", warn: "alert", bad: "alert" };
  return (
    <div className={cx("alert", `alert--${tone}`, className)} role={role || (tone === "bad" ? "alert" : undefined)}>
      <Icon name={icon || icons[tone]} />
      <div>{children}</div>
    </div>
  );
}

export const ErrorAlert = ({ error }) => (error ? <Alert tone="bad">{typeof error === "string" ? error : error.message}</Alert> : null);

export function Chip({ tone = "", icon, children }) {
  return <span className={cx("chip", tone && `chip--${tone}`)}>{icon && <Icon name={icon} size={12} />}{children}</span>;
}

const ROLES = {
  estudiante: { label: "Estudiante", icon: "book" },
  docente: { label: "Docente", icon: "users" },
  administrativo: { label: "Administrativo", icon: "key" },
};
export const roleLabel = (r) => ROLES[r]?.label || r;
export const roleOptions = Object.entries(ROLES).map(([value, v]) => ({ value, label: v.label }));
export function RoleBadge({ role }) {
  return <span className={`badge badge--${role}`}><Icon name={ROLES[role]?.icon || "user"} size={14} />{roleLabel(role)}</span>;
}

/**
 * Etiqueta visible + control + ayuda y error enlazados al control (aria-describedby). El error aparece junto al campo,
 * en texto y con ícono, nunca solo en color (heurísticas 5 y 9).
 */
export function Field({ label, hint, error, grow, children }) {
  const id = useId();
  const ids = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  const control = isValidElement(children) ? cloneElement(children, { "aria-invalid": error ? true : undefined, "aria-describedby": ids }) : children;
  return (
    <label className={cx("field", grow && "field--grow")}>
      <span>{label}</span>
      {control}
      {hint && <small id={`${id}-h`} className="hint">{hint}</small>}
      {error && <small id={`${id}-e`} className="field__error" aria-live="polite"><Icon name="alert" size={14} /> {error}</small>}
    </label>
  );
}

/** Reglas de contraseña visibles mientras se escribe: la persona ve qué falta antes de enviar. */
export const passwordChecks = (v = "") => [
  ["Al menos 8 caracteres", v.length >= 8],
  ["Contiene letras", /[A-Za-z]/.test(v)],
  ["Contiene números", /\d/.test(v)],
];
export function PasswordStrength({ value }) {
  const checks = passwordChecks(value), ok = checks.filter(([, v]) => v).length;
  const label = !value ? "" : ok === 3 ? "Contraseña válida" : "Aún no cumple las reglas";
  return (
    <div className="strength" data-ok={ok}>
      <div className="strength__bar" aria-hidden="true"><i /><i /><i /></div>
      <ul aria-label="Reglas de la contraseña">
        {checks.map(([t, v]) => <li key={t} className={v ? "is-ok" : ""}><Icon name={v ? "check" : "x"} size={12} />{t}<span className="sr-only">{v ? " (cumple)" : " (falta)"}</span></li>)}
      </ul>
      <span className="sr-only" role="status">{label}</span>
    </div>
  );
}

export function Meter({ value, max = 100, label, wide }) {
  return <progress className={cx("meter", wide && "meter--wide")} max={max} value={value} aria-label={label} />;
}

export const Loading = ({ text = "Cargando…" }) => <p className="muted" role="status">{text}</p>;

export function CopyButton({ text, children = "Copiar", className, size = "sm" }) {
  const [state, setState] = useState("idle");
  const t = useRef();
  useEffect(() => () => clearTimeout(t.current), []);
  const done = (s) => { setState(s); clearTimeout(t.current); t.current = setTimeout(() => setState("idle"), 1400); };
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => done("ok")).catch(() => done("fail"));
  return (
    <button type="button" className={className || cx("btn", "btn--ghost", `btn--${size}`)} onClick={copy}>
      {state === "ok" ? <><Icon name="check" size={14} /> Copiado</> : state === "fail" ? "Selecciona y copia" : <><Icon name="copy" size={14} /> {children}</>}
    </button>
  );
}

/** Marcador de posición mientras carga: conserva el tamaño del contenido final. */
export function Skeleton({ w = "100%", h = 16 }) {
  return <span className="skeleton" aria-hidden="true" style={{ width: w, height: h }} />;
}
export function SkeletonRows({ rows = 4, label = "Cargando…" }) {
  return (
    <div className="skeleton-rows" role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} h={44} w={`${92 - i * 6}%`} />)}
    </div>
  );
}

/** Estado vacío: dice qué pasó y qué hacer ahora. */
export function EmptyState({ icon = "search", title, children, action }) {
  return (
    <div className="empty-state">
      <Icon name={icon} size={32} />
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

/** Error con salida: explica y ofrece reintentar (heurística 9). */
export function ErrorRetry({ error, onRetry }) {
  return (
    <div className="card" role="alert">
      <Alert tone="bad">{error?.message || "Algo salió mal."}</Alert>
      {onRetry && <Button icon="refresh" onClick={onRetry}>Reintentar</Button>}
    </div>
  );
}

/** Tecla para mostrar atajos. */
export const Kbd = ({ children }) => <kbd className="kbd">{children}</kbd>;

/** Título de página con subtítulo opcional. */
export function PageHeader({ title, subtitle, meta }) {
  return (
    <>
      <h1>{title}</h1>
      {meta && <p className="lesson-meta">{meta}</p>}
      {subtitle && <p className="subtitle">{subtitle}</p>}
    </>
  );
}
