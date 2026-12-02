import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { post } from "../../shared/api/client";
import { Icon } from "../../shared/ui/Icon";
import { Alert, Button, Chip } from "../../shared/ui/components";
import { useCourse } from "./CourseProvider";
import { shuffle } from "./progressMath";
import { useConfirm } from "../../shared/feedback/FeedbackProvider";

const SECONDS = 20, QUESTIONS = 10;

/** Desafío de la clase. Las preguntas se corrigen en el servidor: aquí solo se muestran y se envían las respuestas. */
export function QuizTab({ cls, s }) {
  const { canSave, classes, updateClass } = useCourse();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [phase, setPhase] = useState("intro"); // intro | playing | result | error
  const [error, setError] = useState(null);
  const [game, setGame] = useState(null);       // { attempt, order, i, pts, ok, lives, streak }
  const [fb, setFb] = useState(null);           // respuesta ya corregida de la pregunta actual
  const [result, setResult] = useState(null);
  const busy = useRef(false);
  const timers = useRef([]);
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Salir a mitad de un desafío: se pide confirmación, porque ese intento no cuenta (heurísticas 3 y 5).
  const exit = async () => {
    const ok = await confirm({ title: "¿Salir del desafío?", body: "Este intento no cuenta, pero no pierdes tu mejor resultado. Podrás empezarlo de nuevo cuando quieras.", confirmLabel: "Salir del desafío", tone: "danger" });
    if (ok) { timers.current.forEach(clearTimeout); busy.current = false; setFb(null); setPhase("intro"); }
  };

  if (!canSave) {
    return (
      <div className="quiz card text-center">
        <Icon name="trophy" size={56} className="quiz__trophy" />
        <h2>Desafío: Clase {cls.n}</h2>
        <p className="subtitle quiz__intro">{cls.quiz.length} preguntas por clase. El quiz solo se rinde con una cuenta de estudiante, para que las notas sean reales.</p>
      </div>
    );
  }

  const start = async () => {
    setError(null); busy.current = true;
    try {
      const r = await post(`/api/quiz/${cls.n}/start`);
      setGame({ attempt: r.attempt, order: shuffle([...cls.quiz.keys()]), i: 0, pts: 0, ok: 0, lives: 3, streak: 0 });
      setFb(null); setResult(null); setPhase("playing");
    } catch (e) { setError(e); }
    busy.current = false;
  };

  const fail = (e) => { setError(e); setPhase("error"); };

  const finish = async (g) => {
    try {
      const r = await post(`/api/quiz/${cls.n}/finish`, { attempt: g.attempt, xp: g.pts });
      updateClass(cls.n, { quiz: r.best, xp: r.xp });
      setResult({ ...r, correct: g.ok, pts: g.pts, noLives: g.lives <= 0 && g.i < QUESTIONS });
      setPhase("result");
    } catch (e) { fail(e); }
  };

  const answer = async (choice, rest) => {
    if (busy.current || !game) return;
    busy.current = true;
    const qIndex = game.order[game.i];
    let r;
    try { r = await post(`/api/quiz/${cls.n}/answer`, { attempt: game.attempt, i: qIndex, j: choice }); }
    catch (e) { busy.current = false; return fail(e); }
    const streak = r.correct ? game.streak + 1 : 0;
    const gained = r.correct ? Math.round((100 + 100 * rest) * Math.min(3, streak)) : 0;
    const next = { ...game, pts: game.pts + gained, ok: game.ok + (r.correct ? 1 : 0), lives: game.lives - (r.correct ? 0 : 1), streak };
    setGame(next);
    setFb({ ...r, choice, gained, streak, timeout: choice < 0 });
    later(() => {
      if (next.i + 1 >= QUESTIONS || next.lives <= 0) { finish({ ...next, i: next.i + 1 }); return; }
      setGame({ ...next, i: next.i + 1 }); setFb(null); busy.current = false;
    }, r.correct ? 1100 : 2600);
  };

  if (phase === "error") {
    const lost = error?.status === 404;
    return (
      <div className="quiz card text-center">
        <Alert tone="bad">{lost ? "Tu intento expiró o se perdió. Empieza el desafío de nuevo." : error?.message}</Alert>
        <div className="actions actions--center"><Button onClick={() => { busy.current = false; setPhase("intro"); }} icon="refresh">Volver al desafío</Button></div>
      </div>
    );
  }

  if (phase === "result" && result) {
    const pct = result.score, ok = pct >= 60, stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 60 ? 1 : 0;
    return (
      <div className="quiz card text-center">
        <div className="score-stars" role="img" aria-label={`${stars} de 3 estrellas`}>
          {[0, 1, 2].map((i) => <Icon key={i} name="star" size={36} className={i < stars ? "is-fill" : "is-off"} />)}
        </div>
        <h2>{ok ? "Clase aprobada" : "Aún no apruebas"}: {pct}%</h2>
        <p>{result.correct} de 10 correctas · {result.pts} puntos{result.noLives ? " · te quedaste sin vidas" : ""}{result.best > pct ? ` · tu mejor resultado sigue siendo ${result.best}%` : ""}</p>
        <p className={`quiz-feedback is-${ok ? "ok" : "bad"}`}>{ok ? "Ya puedes avanzar a la siguiente clase." : "Repasa la guía y vuelve a intentarlo."}</p>
        <div className="actions actions--center">
          <Button variant="ghost" icon="refresh" onClick={() => { busy.current = false; setPhase("intro"); }}>Reintentar</Button>
          {ok && cls.n < classes.length && <Button onClick={() => navigate(`/aula/curso/${cls.n + 1}/video`)}>Siguiente clase <Icon name="arrow-right" size={16} /></Button>}
        </div>
        {ok && <Confetti />}
      </div>
    );
  }

  if (phase === "playing" && game) {
    return <Question key={game.i} cls={cls} game={game} fb={fb} onAnswer={answer} onExit={exit} />;
  }

  return (
    <div className="quiz card text-center">
      <Icon name="trophy" size={56} className="quiz__trophy" />
      <h2>Desafío: Clase {cls.n}</h2>
      <p className="subtitle quiz__intro">10 preguntas · 20 segundos cada una · 3 vidas. Responde rápido para ganar más puntos y encadena aciertos para multiplicar tu racha. Apruebas la clase con 60% o más. Tu nota final del curso usa tu mejor resultado de cada clase.</p>
      {s.quiz != null && <p><Chip tone={s.quiz >= 60 ? "ok" : ""}>Mejor resultado: {s.quiz}%</Chip></p>}
      {error && <Alert tone="bad">{error.message}</Alert>}
      <Button variant="accent" size="lg" onClick={start}><Icon name="play" size={18} /> Empezar desafío</Button>
    </div>
  );
}

/** Una pregunta con su temporizador. Se vuelve a montar en cada pregunta (key), así el reloj parte de cero. */
function Question({ cls, game, fb, onAnswer, onExit }) {
  const q = cls.quiz[game.order[game.i]];
  const options = useMemo(() => shuffle(q.o.map((t, j) => ({ t, j }))), [q]);
  const bar = useRef(null), t0 = useRef(Date.now()), last = useRef(SECONDS);
  const [secs, setSecs] = useState(SECONDS);
  const rest = () => Math.max(0, 1 - (Date.now() - t0.current) / (SECONDS * 1000));

  useEffect(() => {
    if (fb) return;
    const id = setInterval(() => {
      // Mientras hay un diálogo abierto (por ejemplo "¿Salir del desafío?") el reloj espera.
      if (document.querySelector("dialog[open]")) { t0.current += 100; return; }
      const r = rest();
      if (bar.current) { bar.current.style.width = `${r * 100}%`; bar.current.dataset.level = r <= 0.25 ? "danger" : r <= 0.5 ? "warn" : "ok"; }
      const s = Math.ceil(r * SECONDS);
      if (s !== last.current) { last.current = s; setSecs(s); }
      if (r <= 0) { clearInterval(id); onAnswer(-1, 0); }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fb]);

  // Teclado (heurística 7): A–D o 1–4 eligen la opción mostrada en esa posición.
  useEffect(() => {
    if (fb) return;
    const on = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      const i = "abcd".indexOf(e.key.toLowerCase()) >= 0 ? "abcd".indexOf(e.key.toLowerCase()) : ["1", "2", "3", "4"].indexOf(e.key);
      if (i >= 0 && options[i]) { e.preventDefault(); onAnswer(options[i].j, rest()); }
    };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fb, options]);

  const mark = (j) => (fb && j === fb.k ? "right" : fb && j === fb.choice ? "wrong" : "");
  return (
    <div className="quiz">
      <div className="quiz-hud">
        <Chip>Pregunta {game.i + 1}/{QUESTIONS}</Chip>
        <Chip icon="star">{game.pts} pts</Chip>
        <span className={`chip chip--flame${game.streak > 1 ? " is-hot" : ""}`}><Icon name="flame" size={14} /> Racha x{Math.max(1, game.streak)}</span>
        <span className="chip chip--hearts" role="img" aria-label={`Vidas: ${game.lives} de 3`}>
          {[0, 1, 2].map((i) => <Icon key={i} name="heart" size={16} className={i < game.lives ? "is-fill" : "is-lost"} />)}
        </span>
        <span className={`chip chip--time${secs <= 5 && !fb ? " is-danger" : ""}`} aria-label={`${secs} segundos restantes`}><Icon name="clock" size={14} /> {fb ? "—" : `${secs} s`}</span>
        <button type="button" className="quiz-exit" onClick={onExit}>Salir del desafío</button>
      </div>
      <div className="quiz-timer" role="presentation"><i ref={bar} data-level="ok" /></div>
      <div className={`card quiz-card${fb ? (fb.correct ? " pop" : " shake") : ""}`}>
        <p className="quiz-question">{q.q}</p>
        <div className="quiz-options">
          {options.map((o, k) => {
            const m = mark(o.j);
            return (
              <button key={o.j} type="button" className={`quiz-option${m ? ` is-${m}` : ""}`} style={{ "--k": k }} disabled={!!fb} onClick={() => onAnswer(o.j, rest())} aria-keyshortcuts={`${"ABCD"[k]} ${k + 1}`}>
                <span className="quiz-option__letter">{"ABCD"[k]}</span>{o.t}
                {m === "right" && <span className="quiz-option__mark"><Icon name="check" size={14} /> Correcta</span>}
                {m === "wrong" && <span className="quiz-option__mark"><Icon name="x" size={14} /> Tu respuesta</span>}
              </button>
            );
          })}
        </div>
        <div className={`quiz-feedback${fb ? (fb.correct ? " is-ok" : " is-bad") : ""}`} aria-live="assertive">
          {fb ? (fb.correct
            ? `¡Correcto! +${fb.gained} pts${fb.streak > 1 ? ` · racha x${Math.min(3, fb.streak)}` : ""}`
            : `${fb.timeout ? "¡Se acabó el tiempo! " : "Incorrecto. "}Respuesta: ${q.o[fb.k]}${fb.e ? " — " + fb.e : ""}`)
            : <span className="muted">Tip: puedes responder con las teclas A, B, C y D.</span>}
        </div>
      </div>
    </div>
  );
}

/** Confeti al aprobar. Usa los colores del tema y se omite si la persona pidió menos movimiento. */
function Confetti() {
  const [show, setShow] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const pieces = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ left: Math.random() * 100, delay: Math.random() * 0.5, color: ["--primary", "--accent", "--ok", "--confetti-4", "--confetti-5"][i % 5] })), []);
  useEffect(() => { const t = setTimeout(() => setShow(false), 2300); return () => clearTimeout(t); }, []);
  if (!show) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => <i key={i} style={{ left: `${p.left}vw`, background: `var(${p.color})`, animationDelay: `${p.delay}s` }} />)}
    </div>
  );
}
