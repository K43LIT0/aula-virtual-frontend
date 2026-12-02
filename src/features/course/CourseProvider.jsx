import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { get, put } from "../../shared/api/client";
import { useAuth } from "../../app/providers/AuthProvider";

const CourseContext = createContext(null);
const EMPTY = { c: {}, last: 1 };

/**
 * Curso y progreso en memoria. Los estudiantes guardan en el servidor (con retraso de 300 ms);
 * docentes y administrativos ven una vista previa y nada se guarda.
 * Quiz y XP los califica el servidor: aquí solo se reflejan.
 */
export function CourseProvider({ children }) {
  const { user } = useAuth();
  const canSave = user?.role === "estudiante";
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(EMPTY);
  const [error, setError] = useState(null);
  const ref = useRef(EMPTY);
  const timer = useRef(null);

  useEffect(() => {
    let off = false;
    Promise.all([get("/api/course"), get("/api/progress")]).then(([c, p]) => {
      if (off) return;
      const prog = p && p.c ? p : EMPTY;
      ref.current = prog; setProgress(prog); setCourse(c);
    }).catch((e) => !off && setError(e));
    return () => { off = true; };
  }, []);

  // Estado del guardado, visible en la barra superior (heurística 1): idle | saving | saved | error
  const [saveState, setSaveState] = useState("idle");
  const send = useCallback(async (payload) => {
    setSaveState("saving");
    try { await put("/api/progress", payload); setSaveState("saved"); }
    catch { setSaveState("error"); }
  }, []);

  const persist = useCallback((next) => {
    if (!canSave) return;
    clearTimeout(timer.current);
    setSaveState("saving");
    timer.current = setTimeout(() => { timer.current = null; send(next); }, 300);
  }, [canSave, send]);
  const retrySave = useCallback(() => send(ref.current), [send]);

  const commit = useCallback((next) => { ref.current = next; setProgress(next); persist(next); }, [persist]);

  const updateClass = useCallback((n, patch) => {
    const cur = ref.current, prev = cur.c[n] || { video: false, pasos: [], quiz: null };
    commit({ ...cur, c: { ...cur.c, [n]: { ...prev, ...(typeof patch === "function" ? patch(prev) : patch) } } });
  }, [commit]);

  const setLast = useCallback((n) => { if (ref.current.last !== n) commit({ ...ref.current, last: n }); }, [commit]);

  /** Reiniciar borra video y pasos; las notas calificadas se conservan. */
  const resetGuide = useCallback(() => {
    const keep = { c: {}, last: 1 };
    for (const [n, s] of Object.entries(ref.current.c)) if (s.quiz != null) keep.c[n] = { video: false, pasos: [], quiz: s.quiz, xp: s.xp || 0 };
    commit(keep);
  }, [commit]);

  /** Envía ya lo pendiente (antes de cerrar sesión). */
  const flush = useCallback(async () => {
    if (!timer.current) return;
    clearTimeout(timer.current); timer.current = null;
    await send(ref.current);
  }, [send]);

  const value = useMemo(() => ({ course, classes: course?.classes || [], modules: course?.modules || {}, progress, error, canSave, saveState, retrySave, updateClass, setLast, resetGuide, flush }),
    [course, progress, error, canSave, saveState, retrySave, updateClass, setLast, resetGuide, flush]);
  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export const useCourse = () => useContext(CourseContext);
