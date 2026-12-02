import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./app/providers/AuthProvider";
import { RequireAuth, PublicOnly, homeFor } from "./app/guards";
import { useAuth } from "./app/providers/AuthProvider";
import { AppShell } from "./app/layouts/AppShell";
import { CourseProvider } from "./features/course/CourseProvider";
import { Loading } from "./shared/ui/components";
import { ErrorBoundary } from "./app/ErrorBoundary";

// Cada página se carga cuando se visita: el landing no descarga el código del aula.
const LandingPage = lazy(() => import("./features/landing/LandingPage"));
const LoginPage = lazy(() => import("./features/auth/LoginPage"));
const RegisterPage = lazy(() => import("./features/auth/RegisterPage"));
const VerifyPage = lazy(() => import("./features/auth/VerifyPage"));
const ForcedPasswordPage = lazy(() => import("./features/auth/ForcedPasswordPage"));
const HomePage = lazy(() => import("./features/home/HomePage"));
const HelpPage = lazy(() => import("./features/help/HelpPage"));
const CoursePage = lazy(() => import("./features/course/CoursePage"));
const CertificationPage = lazy(() => import("./features/certification/CertificationPage"));
const DocumentPage = lazy(() => import("./features/certification/DocumentPage"));
const StudentsPage = lazy(() => import("./features/students/StudentsPage"));
const StudentDetailPage = lazy(() => import("./features/students/StudentDetailPage"));
const UsersPage = lazy(() => import("./features/users/UsersPage"));
const AccountPage = lazy(() => import("./features/account/AccountPage"));

const STAFF = ["docente", "administrativo"];

function AulaHome() {
  const { user } = useAuth();
  return <Navigate to={homeFor(user.role)} replace />;
}

/** Mapa de rutas. Públicas: inicio, ingreso, registro y verificación. Privadas: todo lo que cuelga de /aula. */
export default function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
      <Suspense fallback={<div className="boot"><Loading /></div>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/ingresar" element={<PublicOnly><LoginPage /></PublicOnly>} />
          <Route path="/registro" element={<PublicOnly><RegisterPage /></PublicOnly>} />
          <Route path="/verificar/:code?" element={<VerifyPage />} />
          <Route path="/cambiar-contrasena" element={<RequireAuth allowMustChange><ForcedPasswordPage /></RequireAuth>} />

          <Route path="/aula" element={<RequireAuth><CourseProvider><AppShell /></CourseProvider></RequireAuth>}>
            <Route index element={<AulaHome />} />
            <Route path="inicio" element={<RequireAuth roles={["estudiante"]}><HomePage /></RequireAuth>} />
            <Route path="ayuda" element={<HelpPage />} />
            <Route path="curso/:clase?/:pestana?" element={<CoursePage />} />
            <Route path="certificacion" element={<RequireAuth roles={["estudiante"]}><CertificationPage /></RequireAuth>} />
            <Route path="certificacion/documento" element={<RequireAuth roles={["estudiante"]}><DocumentPage /></RequireAuth>} />
            <Route path="estudiantes" element={<RequireAuth roles={STAFF}><StudentsPage /></RequireAuth>} />
            <Route path="estudiantes/:id" element={<RequireAuth roles={STAFF}><StudentDetailPage /></RequireAuth>} />
            <Route path="usuarios" element={<RequireAuth roles={["administrativo"]}><UsersPage /></RequireAuth>} />
            <Route path="cuenta" element={<AccountPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
    </AuthProvider>
  );
}
