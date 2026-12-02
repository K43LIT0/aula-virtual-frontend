import { PageHeader, RoleBadge } from "../../shared/ui/components";
import { useAuth } from "../../app/providers/AuthProvider";
import { PasswordForm } from "../auth/PasswordForm";

export default function AccountPage() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Mi cuenta" subtitle={<>{user.name} · {user.username} · <RoleBadge role={user.role} /></>} />
      <div className="card card--narrow">
        <h2>Cambiar contraseña</h2>
        <PasswordForm />
      </div>
    </>
  );
}
