import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { get } from "../../shared/api/client";
import { useAsync } from "../../shared/hooks/useAsync";
import { Icon } from "../../shared/ui/Icon";
import { ThemeToggle } from "../../shared/theme/ThemeToggle";
import { useAuth } from "../../app/providers/AuthProvider";
import { homeFor } from "../../app/guards";
import { Certificate } from "../certification/Certificate";
import { extractCode } from "../auth/verifyCode";
import { LabMap } from "./LabMap";
import { TryQuestion } from "./TryQuestion";
import { Reveal, Tilt, Typed, Words, useInView, useReducedMotion } from "./motion";
import "./landing.css";

const FAQ = (pass) => [
  ["¿Qué necesito para empezar?", "Un PC con VMware Workstation o Player instalado. Kali Linux y las máquinas vulnerables las armas tú en las clases 2 y 3, siguiendo la guía."],
  ["¿Por dónde empiezo si soy nuevo?", "El módulo 1 empieza por el marco legal y la planificación, arma tu laboratorio y te enseña Linux y redes aplicadas al pentesting antes de pasar al reconocimiento y la explotación."],
  ["¿Cuánto dura cada clase?", "Cada clase está planificada para 60 minutos entre video, laboratorio y desafío."],
  ["¿Cómo se calcula mi nota?", "Es el promedio de los quizzes de las 20 clases, convertido a escala de 20. De cada clase cuenta tu mejor resultado. La nota se calcula cuando rindes los 20 quizzes."],
  ["¿Puedo repetir un quiz?", "Sí, las veces que quieras. Se queda con tu mejor resultado, y si tu nota sube, tu certificado o constancia se actualiza con el mismo código."],
  [`¿Y si no llego a ${pass}?`, `Recibes una constancia de participación. Puedes seguir repitiendo quizzes: si llegas a ${pass}, recibes el certificado de aprobación.`],
  ["¿Es legal lo que voy a practicar?", "Lo es porque todo se hace en tu laboratorio, contra máquinas tuyas. El curso empieza por la autorización y el alcance, y al crear tu cuenta aceptas practicar solo en tu laboratorio aislado y con autorización por escrito."],
];

/** Página de inicio pública: explica el curso y lleva a crear la cuenta. Todo el contenido sale del curso real. */
export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data: syl, error: sylError } = useAsync(() => get("/api/syllabus"));
  const [code, setCode] = useState("");
  const [typed, setTyped] = useState(false);
  const [chainRef, chainIn] = useInView(0.25);
  const reduced = useReducedMotion();

  // Cabecera: se compacta al bajar y una barra marca cuánto de la página se ha recorrido.
  const [scrolled, setScrolled] = useState(false);
  const bar = useRef(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      setScrolled(scrollY > 24);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  // Enlaces antiguos de verificación: /?verificar=CODIGO
  const legacy = params.get("verificar");
  useEffect(() => { document.title = "Pentesting Ético: aprende a hackear con permiso"; }, []);
  if (legacy) return <Navigate to={`/verificar/${encodeURIComponent(legacy.slice(0, 20))}`} replace />;

  const pass = syl?.pass ?? 13;
  const canRegister = syl ? syl.registration : true;
  const register = canRegister && !user;

  const CtaRegister = ({ className = "btn btn--lg", children = "Crear mi cuenta" }) =>
    register ? <Link className={className} to="/registro">{children}</Link> : null;
  const CtaLogin = ({ className, children }) =>
    <Link className={className} to={user ? homeFor(user.role) : "/ingresar"}>{user ? "Ir a mi aula" : children}</Link>;

  return (
    <div className={`landing${reduced ? "" : " is-anim"}`}>
      <a className="skip" href="#contenido">Saltar al contenido</a>

      <header className={`top${scrolled ? " is-scrolled" : ""}`}>
        <div className="wrap top__in">
          <Link className="logo" to="/" aria-label="Pentesting Ético, inicio"><Icon name="shield" size={30} /><span>Pentesting Ético</span></Link>
          <nav className="top__nav" aria-label="Principal">
            <a href="#clase">Cómo es una clase</a><a href="#programa">Programa</a><a href="#certificacion">Certificación</a><a href="#preguntas">Preguntas</a><Link to="/verificar">Verificar documento</Link>
          </nav>
          <div className="top__cta">
            <ThemeToggle />
            <CtaLogin className={`btn btn--sm ${user ? "" : "btn--ghost"}`}>Ingresar</CtaLogin>
            <CtaRegister className="btn btn--sm">Crear cuenta</CtaRegister>
          </div>
        </div>
        <div className="top__bar" ref={bar} aria-hidden="true" />
      </header>

      <main id="contenido">
        <section className="hero">
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <h1 aria-label="Aprende a hackear. Con permiso, y solo en tu laboratorio.">
                <span aria-hidden="true"><Words text="Aprende a hackear." /></span>
                <span className="hero__accent" aria-hidden="true"><Words text="Con permiso, y solo en tu laboratorio." from={3} /></span>
              </h1>
              <p className="hero__lead hero__in" style={{ "--i": 0 }}>Un curso de pentesting ético de 20 clases: video, laboratorio guiado paso a paso y un desafío por clase. Terminas con un certificado que cualquiera puede verificar.</p>
              <div className="hero__actions hero__in" style={{ "--i": 1 }}>
                <CtaRegister />
                <a className="btn btn--lg btn--ghost" href="#programa">Ver el programa</a>
                {!register && <CtaLogin className="btn btn--lg">Ingresar</CtaLogin>}
              </div>
              <p className="hero__note hero__in" style={{ "--i": 2 }}>20 clases en 4 módulos · certificado desde {pass} sobre 20</p>
            </div>
            <LabMap classes={syl?.classes} />
          </div>
        </section>

        <section className="section" id="clase">
          <div className="wrap class">
            <div className="class__intro">
              <Reveal as="h2">Cada clase tiene tres partes. Mira, practica, demuestra.</Reveal>
              <ol className="steps">
                <Reveal as="li" delay={1}><b>Mira el video.</b> Entiendes el concepto antes de tocar nada.</Reveal>
                <Reveal as="li" delay={2}><b>Practica en tu laboratorio.</b> Una guía con los comandos exactos y lo que debes ver al terminar cada paso.</Reveal>
                <Reveal as="li" delay={3}><b>Demuestra lo aprendido.</b> Un desafío de 10 preguntas, 20 segundos cada una y 3 vidas. Cuenta tu mejor resultado.</Reveal>
              </ol>
              <Reveal as="p" delay={4} className="class__plan">Cada clase está planificada para 60 minutos.</Reveal>
            </div>
            <div className="class__demo">
              <Reveal as="article" className="sample" delay={1}>
                <h3>Un paso real de la Clase 6 <span className="sample__min">7 min</span></h3>
                <p className="sample__t">Inicia la captura y genera tráfico FTP</p>
                <ol className="sample__list">
                  <li>Pulsa la aleta azul (Start capturing packets).</li>
                  <li>Abre una terminal y conéctate al FTP de Metasploitable:</li>
                </ol>
                <Typed text="ftp 192.168.56.102" onDone={() => setTyped(true)} />
                <p className="sample__more">Cuando pida el usuario escribe <code>msfadmin</code> y como contraseña <code>msfadmin</code>.</p>
                <p className={`note note--late${typed ? " is-in" : ""}`}><Icon name="check-circle" /><span><b>Debes ver:</b> en Wireshark la lista de paquetes se llenó de tráfico. Si no, revisa que elegiste eth0.</span></p>
              </Reveal>
              <Reveal delay={2}><TryQuestion /></Reveal>
            </div>
          </div>
        </section>

        <section className="section section--ruled" id="programa">
          <div className="wrap">
            <Reveal as="h2" className="section__title">Cuatro módulos, las fases de un pentest real.</Reveal>
            <Reveal as="p" delay={1} className="section__lead">Sigues el mismo orden de un trabajo profesional: armas el laboratorio, reconoces el objetivo, lo explotas con control y entregas el informe. Son 20 clases.</Reveal>
            <div className={`chain${chainIn ? " is-in" : ""}`} ref={chainRef} aria-live="polite">
              {syl
                ? Object.entries(syl.modules).map(([m, name], idx) => {
                  const items = syl.classes.filter((c) => String(c.modulo) === m);
                  return (
                    <section key={m} className="phase" data-phase={m} style={{ "--p": idx }}>
                      <span className="phase__dot" aria-hidden="true">{m}</span>
                      <h3>{name}</h3>
                      <ol start={items[0]?.n}>{items.map((c, j) => <li key={c.n} style={{ "--j": j }}>{c.titulo}</li>)}</ol>
                    </section>
                  );
                })
                : <p className="muted">{sylError ? "No pudimos cargar el programa ahora. Crea tu cuenta para verlo dentro del aula." : "Cargando el programa…"}</p>}
            </div>
          </div>
        </section>

        <section className="section section--band" id="certificacion">
          <div className="wrap cert">
            <div className="cert__copy">
              <Reveal as="h2">Termina con un documento que se puede comprobar.</Reveal>
              <Reveal as="p" delay={1}>Tu nota final es el promedio de los quizzes de las 20 clases, y cuenta tu mejor intento de cada una.</Reveal>
              <ul className="rules">
                <Reveal as="li" delay={2}><b>{pass} o más sobre 20:</b> certificado de aprobación.</Reveal>
                <Reveal as="li" delay={3}><b>Menos de {pass}:</b> constancia de participación.</Reveal>
                <Reveal as="li" delay={4}><b>¿Quieres subir tu nota?</b> Repite los quizzes: tu documento se actualiza.</Reveal>
              </ul>
              <Reveal as="p" delay={5}>Cada documento lleva un código y una página pública para verificar que es auténtico. Lo guardas en tu dispositivo con un clic.</Reveal>
              <Reveal delay={6}><CtaRegister className="btn btn--band btn--lg" /></Reveal>
            </div>
            <Reveal as="figure" className="cert__doc" delay={2}>
              <Tilt>
                <Certificate sample name="Nombre Apellido" type="certificado" nota={16.5} min={pass} code="AV-XXXXX-XXXXX" verifyUrl="/verificar/CÓDIGO" />
              </Tilt>
              <div className="stamp" aria-hidden="true"><Icon name="check" size={26} /><span>Verificable</span></div>
              <figcaption>Ejemplo ilustrativo, no es un documento real.</figcaption>
            </Reveal>
          </div>
        </section>

        <section className="section" id="preguntas">
          <div className="wrap faq">
            <Reveal as="h2">Preguntas frecuentes</Reveal>
            <div className="faq__list">
              {FAQ(pass).map(([q, a], i) => <Reveal key={q} delay={Math.min(i, 4)}><details><summary><span>{q}</span></summary><p>{a}</p></details></Reveal>)}
            </div>
          </div>
        </section>

        <section className="section section--end">
          <div className="wrap end">
            <Reveal as="h2">Empieza hoy con la Clase 1.</Reveal>
            <Reveal as="p" delay={1}>Crea tu cuenta, guarda tu avance y llega al certificado a tu ritmo.</Reveal>
            <Reveal className="hero__actions end__actions" delay={2}>
              <CtaRegister />
              <CtaLogin className={`btn btn--lg ${register ? "btn--ghost" : ""}`}>{register ? "Ya tengo cuenta" : "Ingresar"}</CtaLogin>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot__in">
          <p className="foot__ethics">Este curso enseña a evaluar la seguridad de sistemas propios o con autorización por escrito. No uses lo aprendido contra equipos ajenos.</p>
          <form className="verify" onSubmit={(e) => { e.preventDefault(); navigate(`/verificar/${extractCode(code) || encodeURIComponent(code.trim().slice(0, 20))}`); }}>
            <label htmlFor="verificar">Verificar un documento</label>
            <div className="verify__row">
              <input id="verificar" value={code} onChange={(e) => setCode(e.target.value)} placeholder="AV-XXXXX-XXXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
              <button className="btn btn--ghost btn--sm" type="submit">Verificar</button>
            </div>
          </form>
        </div>
      </footer>
    </div>
  );
}
