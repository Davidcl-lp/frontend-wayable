"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { UserAccessibilityProfile } from "@/modules/authentication/domain/models/AuthenticatedUser";
import {
  accessibilityProfileOptions,
  AccessibilityProfileOption,
} from "@/modules/navigation/domain/models/AccessibilityProfile";

export function AccessibilityNeedsScreen(): React.JSX.Element {
  const authentication = useAuthentication();
  const { clearError } = authentication;

  useEffect((): void => clearError(), [clearError]);

  if (authentication.status === "restoring") {
    return <p style={{ maxWidth: 480, margin: "60px auto", padding: 24 }}>Cargando...</p>;
  }

  if (authentication.user === null) {
    return (
      <div style={{ maxWidth: 480, margin: "60px auto", padding: 24, color: "#102a36" }}>
        <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 16 }}>Tus necesidades</h1>
        <p>
          <Link href="/login" style={{ color: "#087f62", fontWeight: "bold" }}>Entra</Link> para guardar cómo te mueves en tu cuenta.
        </p>
      </div>
    );
  }

  return <AccessibilityNeedsForm key={authentication.user.id} initialProfile={authentication.user.accessibilityProfile} />;
}

interface AccessibilityNeedsFormProps {
  readonly initialProfile: UserAccessibilityProfile | null;
}

function AccessibilityNeedsForm({ initialProfile }: AccessibilityNeedsFormProps): React.JSX.Element {
  const authentication = useAuthentication();
  const [selectedProfile, setSelectedProfile] = useState<UserAccessibilityProfile | null>(initialProfile);
  const [saved, setSaved] = useState(false);

  async function save(): Promise<void> {
    setSaved(false);
    try {
      await authentication.updateAccessibilityProfile(selectedProfile);
      setSaved(true);
    } catch {
      return;
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: "60px auto", padding: 24, color: "#102a36" }}>
      <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 8 }}>Tus necesidades</h1>
      <p style={{ color: "#52666d", marginBottom: 24 }}>Elige cómo te mueves para que las rutas se adapten a ti.</p>
      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: "bold", marginBottom: 8 }}>¿Cómo te mueves?</legend>
        {accessibilityProfileOptions.map((option: AccessibilityProfileOption) => (
          <label
            key={option.value}
            style={{
              display: "block",
              padding: 12,
              marginBottom: 8,
              border: selectedProfile === option.value ? "2px solid #087f62" : "1px solid #bdccc5",
              borderRadius: 12,
              cursor: "pointer",
            }}
          >
            <input
              type="radio"
              name="accessibilityProfile"
              value={option.value}
              checked={selectedProfile === option.value}
              onChange={(): void => setSelectedProfile(option.value)}
              style={{ marginRight: 8 }}
            />
            <b>{option.label}</b>
            <span style={{ display: "block", fontSize: 14, color: "#52666d", marginLeft: 24 }}>{option.description}</span>
          </label>
        ))}
        <label style={{ display: "block", padding: 12, marginBottom: 16, border: selectedProfile === null ? "2px solid #087f62" : "1px solid #bdccc5", borderRadius: 12, cursor: "pointer" }}>
          <input
            type="radio"
            name="accessibilityProfile"
            value=""
            checked={selectedProfile === null}
            onChange={(): void => setSelectedProfile(null)}
            style={{ marginRight: 8 }}
          />
          <b>Prefiero no decirlo</b>
        </label>
      </fieldset>
      {authentication.errorMessage && <p style={{ color: "#aa3441", marginBottom: 16 }}>{authentication.errorMessage}</p>}
      {saved && <p role="status" style={{ color: "#087f62", marginBottom: 16 }}>Guardado</p>}
      <button
        type="button"
        onClick={(): void => {
          void save();
        }}
        disabled={authentication.pendingAction === "update-needs"}
        style={{ width: "100%", padding: 12, background: "#087f62", color: "white", borderRadius: 10, fontWeight: "bold" }}
      >
        {authentication.pendingAction === "update-needs" ? "Guardando..." : "Guardar"}
      </button>
      <p style={{ marginTop: 16 }}>
        <Link href="/" style={{ color: "#087f62", fontWeight: "bold" }}>Volver al mapa</Link>
      </p>
    </div>
  );
}
