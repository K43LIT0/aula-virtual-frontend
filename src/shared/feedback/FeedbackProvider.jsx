// Avisos (toasts) y confirmaciones: un solo sistema para toda la aplicación (heurísticas 1, 3, 4 y 5 de Nielsen).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import "./feedback.css";

const FeedbackContext = createContext(null);
const ICON = { ok: "check-circle", bad: "alert", info: "info", warn: "alert" };

function Toast({ t, onClose }) {
  const [paused, setPaused] = useState(false);
  // Se descarta solo (4,5 s; 7 s si trae una acción), salvo que el puntero o el foco estén encima.
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(onClose, t.duration);
    return () => clearTimeout(id);
  }, [paused, t.duration, onClose]);
  return (
    <div className={`toast toast--${t.tone}${t.leaving ? " is-leaving" : ""}`} role={t.tone === "bad" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <Icon name={ICON[t.tone] || "info"} />
      <span className="toast__text">{t.text}</span>
      {t.action && <button type="button" className="toast__action" onClick={() => { t.action.onClick(); onClose(); }}>{t.action.label}</button>}
      <button type="button" className="toast__close" aria-label="Cerrar aviso" onClick={onClose}><Icon name="x" size={16} /></button>
    </div>
  );
}

function ConfirmDialog({ dlg, onResult }) {
  const ref = useRef(null);
  useEffect(() => { if (dlg && ref.current && !ref.current.open) ref.current.showModal(); }, [dlg]);
  if (!dlg) return null;
  const danger = dlg.tone === "danger";
  return (
    <dialog ref={ref} className="dlg" aria-labelledby="dlg-title" aria-describedby="dlg-body"
      onCancel={(e) => { e.preventDefault(); onResult(false); }}
      onClick={(e) => { if (e.target === ref.current) onResult(false); }}>
      <div className="dlg__icon" data-tone={danger ? "bad" : "info"}><Icon name={danger ? "alert" : "info"} size={22} /></div>
      <h2 id="dlg-title" className="dlg__title">{dlg.title}</h2>
      <p id="dlg-body" className="dlg__body">{dlg.body}</p>
      <div className="dlg__actions">
        {/* En acciones destructivas el foco empieza en "Cancelar": Enter nunca destruye por accidente. */}
        <button type="button" className="btn btn--ghost" autoFocus={danger} onClick={() => onResult(false)}>{dlg.cancelLabel || "Cancelar"}</button>
        <button type="button" className={`btn${danger ? " btn--danger-solid" : ""}`} autoFocus={!danger} onClick={() => onResult(true)}>{dlg.confirmLabel || "Aceptar"}</button>
      </div>
    </dialog>
  );
}

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dlg, setDlg] = useState(null);
  const seq = useRef(0);

  const close = useCallback((id) => {
    setToasts((l) => l.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), 200);
  }, []);

  /** toast({ tone: "ok"|"bad"|"info"|"warn", text, action?: { label, onClick } }) */
  const toast = useCallback(({ tone = "ok", text, action, duration }) => {
    const id = ++seq.current;
    setToasts((l) => [...l.slice(-3), { id, tone, text, action, duration: duration ?? (action ? 7000 : 4500) }]);
    return id;
  }, []);

  /** confirm({ title, body, confirmLabel, tone: "danger" }) -> Promise<boolean> */
  const confirm = useCallback((opts) => new Promise((resolve) => setDlg({ ...opts, resolve })), []);
  const onResult = useCallback((v) => { setDlg((d) => { d?.resolve(v); return null; }); }, []);

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);
  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div className="toasts" role="region" aria-label="Avisos">
        {toasts.map((t) => <Toast key={t.id} t={t} onClose={() => close(t.id)} />)}
      </div>
      <ConfirmDialog dlg={dlg} onResult={onResult} />
    </FeedbackContext.Provider>
  );
}

export const useFeedback = () => useContext(FeedbackContext);
export const useToast = () => useFeedback().toast;
export const useConfirm = () => useFeedback().confirm;
