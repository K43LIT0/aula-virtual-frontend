import { Component } from "react";
import { Alert, Button, LinkButton } from "../shared/ui/components";

const CHUNK = /dynamically imported module|Importing a module script failed|Loading chunk|Failed to fetch/i;
const FLAG = "aula-reloaded";

/**
 * Red de seguridad (heurística 9): si una pantalla no carga, nunca se deja en blanco.
 * El caso típico es una pestaña abierta durante una publicación nueva: el archivo viejo ya no existe.
 * Se recarga una sola vez de forma automática; si el problema sigue, se explica y se ofrece la salida.
 */
export class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) {
    let tried = false;
    try { tried = !!sessionStorage.getItem(FLAG); } catch { /* sin almacenamiento */ }
    if (CHUNK.test(String(error?.message)) && !tried) {
      try { sessionStorage.setItem(FLAG, "1"); } catch { /* sin almacenamiento */ }
      location.reload();
    }
  }
  componentDidMount() { setTimeout(() => { try { sessionStorage.removeItem(FLAG); } catch { /* nada */ } }, 5000); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="boot">
        <div className="card" style={{ maxWidth: 480 }} role="alert">
          <h1 style={{ fontSize: 24 }}>No se pudo cargar esta pantalla</h1>
          <Alert tone="warn">Es probable que haya una versión nueva del aula. Recarga la página para continuar; tu avance guardado no se pierde.</Alert>
          <div className="actions">
            <Button icon="refresh" onClick={() => location.reload()}>Recargar la página</Button>
            <LinkButton href="/" variant="ghost">Ir al inicio</LinkButton>
          </div>
        </div>
      </div>
    );
  }
}
