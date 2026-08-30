import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-[var(--background)] p-5">
          <div className="text-sm text-[var(--muted)]">Loading...</div>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
