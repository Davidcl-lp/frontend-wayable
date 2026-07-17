"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect } from "react";
import { useAuthentication } from "../hooks/useAuthentication";

export function LoginScreen(): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const { clearError } = authentication;

  useEffect((): void => clearError(), [clearError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    try {
      await authentication.login({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
      router.push("/");
    } catch {
      return;
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: "60px auto", padding: 24, color: "#102a36" }}>
      <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 24 }}>
        Entrar en way<span style={{ color: "#15803d" }}>able</span>
      </h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-email" style={{ display: "block", marginBottom: 4 }}>Email</label>
        <input id="login-email" name="email" type="email" autoComplete="email" required style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16 }} />
        <label htmlFor="login-password" style={{ display: "block", marginBottom: 4 }}>Contraseña</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" required style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16 }} />
        {authentication.errorMessage && <p style={{ color: "#aa3441", marginBottom: 16 }}>{authentication.errorMessage}</p>}
        <button
          type="submit"
          disabled={authentication.pendingAction === "login"}
          style={{ width: "100%", padding: 12, background: "#087f62", color: "white", borderRadius: 10, fontWeight: "bold" }}
        >
          {authentication.pendingAction === "login" ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        ¿No tienes cuenta? <Link href="/signup" style={{ color: "#087f62", fontWeight: "bold" }}>Regístrate</Link>
      </p>
    </div>
  );
}
