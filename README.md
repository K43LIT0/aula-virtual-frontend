# Aula Virtual · Pentesting Ético — Frontend

Interfaz del Aula Virtual del curso de Pentesting Ético, hecha con **React 18 + Vite**: landing, ingreso y registro, aula (video, guía y quiz de cada clase), certificación, verificación pública de documentos, seguimiento para docentes y gestión de usuarios. Modo claro y oscuro.

El servidor está en otro repositorio: [aula-virtual-backend](https://github.com/K43LIT0/aula-virtual-backend). Este frontend **necesita** ese backend para funcionar (API de sesión, curso, quizzes y certificados).

## Ejecutar

```powershell
npm install
npm run dev            # http://localhost:5173 con recarga en caliente
```

Con el backend corriendo en el puerto 3000, Vite le reenvía `/api` y `/media`.

Para producción:

```powershell
npm run build          # genera dist/, que sirve el backend
```

## Estructura

```
src/
├── main.jsx · App.jsx     arranque y mapa de rutas
├── app/                   proveedor de sesión, guardas de ruta, layouts y paleta de comandos
├── shared/                api · ui (componentes, íconos) · theme · hooks · lib (QR, formato) · styles (tokens claro y oscuro)
└── features/              un módulo por tema
    ├── landing/             página de inicio
    ├── auth/                ingreso, registro, cambio de contraseña, verificación
    ├── course/              clase: video, guía y quiz (+ barra lateral)
    ├── certification/       nota final, certificado y constancia (se guarda como PNG con QR)
    ├── students/            seguimiento (docente y administrativo)
    ├── users/               gestión de usuarios (administrativo)
    ├── account/             mi cuenta
    ├── home/                inicio del aula
    └── help/                ayuda y atajos
```

## Rutas

| Ruta | Quién | Página |
|---|---|---|
| `/` | todos | Landing |
| `/ingresar` · `/registro` | sin sesión | Ingreso y registro de estudiantes |
| `/verificar` · `/verificar/:código` | todos | Verificación de certificado o constancia |
| `/aula/inicio` | estudiante | Qué sigue, ruta de las 20 clases y avance |
| `/aula/curso/:clase/:pestana` | todos | Clase (`video`, `guia`, `quiz`) |
| `/aula/certificacion` · `/documento` | estudiante | Nota final y documento descargable |
| `/aula/estudiantes` | docente, administrativo | Seguimiento |
| `/aula/usuarios` | administrativo | Gestión de usuarios |

## Reglas de diseño

- **Tokens** de color, espacio y tipografía en `src/shared/styles/tokens.css` para los dos temas; sin valores sueltos en los componentes.
- **CSP estricta** (`script-src 'self'; style-src 'self'`): sin scripts ni atributos `style=""` en el HTML.
- Todo acceso a la API pasa por `src/shared/api/client.js`. Quiz y notas los califica el servidor; el cliente solo los refleja.
- Respeta `prefers-reduced-motion`; contraste AA en ambos temas.
