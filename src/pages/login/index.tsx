import { LoginForm } from "@/features/auth/ui/LoginForm";

export default function LoginPage() {
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <h2 style={{ marginTop: 0, marginBottom: 16 }}>Вход</h2>
        <LoginForm />
      </div>
    </div>
  );
}
