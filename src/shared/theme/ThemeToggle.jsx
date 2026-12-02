import { Icon } from "../ui/Icon";
import { useTheme } from "./ThemeProvider";

/** Botón que alterna entre modo oscuro y claro. Muestra el ícono del modo al que se cambiará. */
export function ThemeToggle({ className = "btn btn--ghost btn--sm theme-btn" }) {
  const { theme, toggle } = useTheme();
  const next = theme === "dark" ? "claro" : "oscuro";
  return (
    <button type="button" className={className} onClick={toggle} aria-label={`Cambiar a modo ${next}`} title={`Modo ${next}`}>
      <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
    </button>
  );
}
