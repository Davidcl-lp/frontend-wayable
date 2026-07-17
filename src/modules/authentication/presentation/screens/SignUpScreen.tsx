"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuthentication } from "../hooks/useAuthentication";

const minimumPasswordLength = 8;

export function SignUpScreen(): React.JSX.Element {
  const router = useRouter();
  const authentication = useAuthentication();
  const { clearError } = authentication;
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  useEffect((): void => clearError(), [clearError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    setValidationMessage(null);

    if (password.length < minimumPasswordLength) {
      setValidationMessage("La contraseña tiene que tener al menos 8 caracteres");
      return;
    }

    try {
      await authentication.register({
        displayName: String(formData.get("displayName") ?? ""),
        email: String(formData.get("email") ?? ""),
        password,
      });
      router.push("/");
    } catch {
      return;
    }
  }

  const errorMessage = validationMessage ?? authentication.errorMessage;

  return (
    <div style={{ maxWidth: 400, margin: "60px auto", padding: 24, color: "#102a36" }}>
      <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 24 }}>
        Crear cuenta en way<span style={{ color: "#15803d" }}>able</span>
      </h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="signup-name" style={{ display: "block", marginBottom: 4 }}>Nombre</label>
        <input id="signup-name" name="displayName" type="text" autoComplete="name" required style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16 }} />
        <label htmlFor="signup-email" style={{ display: "block", marginBottom: 4 }}>Email</label>
        <input id="signup-email" name="email" type="email" autoComplete="email" required style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16 }} />
        <label htmlFor="signup-password" style={{ display: "block", marginBottom: 4 }}>Contraseña</label>
        <input id="signup-password" name="password" type="password" autoComplete="new-password" required style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16 }} />
        {errorMessage && <p style={{ color: "#aa3441", marginBottom: 16 }}>{errorMessage}</p>}
        <button
          type="submit"
          disabled={authentication.pendingAction === "register"}
          style={{ width: "100%", padding: 12, background: "#087f62", color: "white", borderRadius: 10, fontWeight: "bold" }}
        >
          {authentication.pendingAction === "register" ? "Creando cuenta..." : "Crear cuenta"}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        ¿Ya tienes cuenta? <Link href="/login" style={{ color: "#087f62", fontWeight: "bold" }}>Entra</Link>
      </p>
    </div>
  );
}
