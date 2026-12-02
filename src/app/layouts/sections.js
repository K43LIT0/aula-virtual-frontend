// Secciones del aula por rol: lo usan la barra lateral y la paleta de comandos, para que nunca se desincronicen.
export const SECTIONS = {
  estudiante: [
    ["/aula/inicio", "Inicio", "home"], ["/aula/curso", "Curso", "book"],
    ["/aula/certificacion", "Mi certificación", "award"], ["/aula/ayuda", "Ayuda", "help"],
  ],
  docente: [["/aula/estudiantes", "Estudiantes", "users"], ["/aula/curso", "Curso", "book"], ["/aula/ayuda", "Ayuda", "help"]],
  administrativo: [
    ["/aula/usuarios", "Usuarios", "key"], ["/aula/estudiantes", "Estudiantes", "users"],
    ["/aula/curso", "Curso", "book"], ["/aula/ayuda", "Ayuda", "help"],
  ],
};
