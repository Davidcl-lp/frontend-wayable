"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError("Email o contraseña incorrectos");
      } else {
        localStorage.setItem("accessToken", data.accessToken);
        router.push("/");
      }
    } catch (err) {
      console.log(err);
      setError("No se pudo conectar con el servidor");
    }
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 400, margin: "60px auto", padding: 24, color: "#102a36" }}>
      <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 24 }}>
        Entrar en way<span style={{ color: "#15803d" }}>able</span>
      </h1>
      <form onSubmit={handleSubmit}>
        <label style={{ display: "block", marginBottom: 4 }}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16 }}
        />
        <label style={{ display: "block", marginBottom: 4 }}>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: "100%", padding: 10, border: "1px solid #bdccc5", borderRadius: 10, marginBottom: 16 }}
        />
        {error && <p style={{ color: "#aa3441", marginBottom: 16 }}>{error}</p>}
        <button
          type="submit"
          disabled={loading}
          style={{ width: "100%", padding: 12, background: "#087f62", color: "white", borderRadius: 10, fontWeight: "bold" }}
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        ¿No tienes cuenta? <Link href="/signup" style={{ color: "#087f62", fontWeight: "bold" }}>Regístrate</Link>
      </p>
    </div>
  );
}
