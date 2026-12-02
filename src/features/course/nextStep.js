import { quizDone } from "./progressMath";

/** Estado de una clase del estudiante: qué parte falta. */
export function classState(cls, s = {}) {
  const video = !!s.video, guide = (s.pasos || []).length === cls.pasos.length, quiz = quizDone(s);
  return { video, guide, quiz, done: quiz, started: video || (s.pasos || []).length > 0 || s.quiz != null };
}

/**
 * El siguiente paso razonable para quien vuelve al aula (heurística 6: reconocer, no recordar).
 * El curso es secuencial: es la primera clase sin aprobar, y dentro de ella la primera parte pendiente (video, guía, quiz).
 */
export function nextStep(classes, progress) {
  if (!classes.length) return null;
  for (const cls of classes) {
    const st = classState(cls, progress.c[cls.n]);
    if (st.done) continue;
    const tab = !st.video ? "video" : !st.guide ? "guia" : "quiz";
    const label = { video: "Ver el video", guia: "Seguir con la guía de laboratorio", quiz: "Rendir el desafío" }[tab];
    return { cls, tab, label, fresh: !st.started };
  }
  return null; // todo aprobado
}
