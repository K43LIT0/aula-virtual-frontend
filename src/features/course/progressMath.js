// Cálculos de avance para mostrar en pantalla. La nota oficial la calcula siempre el servidor.
export const quizDone = (s) => !!s && s.quiz != null && s.quiz >= 60;

/**
 * Secuencia del curso: una clase se abre al aprobar el desafío de la anterior. Devuelve el número de la clase en la que va
 * el estudiante (la primera sin aprobar); todas las anteriores y esa están abiertas. El servidor aplica la misma regla.
 */
export function currentClass(classes, progress) {
  const c = classes.find((x) => !quizDone(progress.c[x.n]));
  return (c || classes[classes.length - 1]).n;
}

/** Avance total (0–100), XP y clases aprobadas. Video 20 + pasos 40 + quiz 40 por clase. */
export function summarize(classes, progress) {
  let tot = 0, xp = 0, finished = 0;
  for (const c of classes) {
    const s = progress.c[c.n] || {};
    let p = s.video ? 20 : 0;
    p += Math.round(40 * ((s.pasos || []).length / c.pasos.length));
    if (s.quiz != null) p += Math.round(40 * Math.min(1, s.quiz / 100));
    tot += p;
    xp += (s.xp || 0) + (s.video ? 50 : 0) + (s.pasos || []).length * 20;
    if (quizDone(s)) finished++;
  }
  return { pct: Math.round(tot / classes.length), xp, finished };
}

export function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
