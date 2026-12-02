import { Link } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon";
import { ThemeToggle } from "../../shared/theme/ThemeToggle";
import "../../features/auth/auth.css";

/** Marco de las pantallas de acceso: texto de bienvenida a la izquierda y el formulario a la derecha. */
export function AuthLayout({ children }) {
  return (
    <div className="aula">
      <div className="auth">
        <div className="auth__wrap">
          <section className="auth__intro">
            <div className="auth__top">
              <Link className="auth__home" to="/"><Icon name="arrow-left" size={14} /> Volver al inicio</Link>
              <ThemeToggle />
            </div>
            <Icon name="shield" size={44} className="auth__logo" />
            <h1>Aula Virtual</h1>
            <p className="auth__lead">Curso de Pentesting Ético: 20 clases con video, laboratorio guiado y un desafío por clase.</p>
            <p className="auth__legal"><Icon name="lock" size={16} /><span>Todas las prácticas se realizan en tu laboratorio aislado y con autorización por escrito.</span></p>
          </section>
          {children}
        </div>
      </div>
    </div>
  );
}
