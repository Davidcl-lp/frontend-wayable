"use client";

import { FormEvent, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import { clearReportDraft } from "@/modules/community/presentation/obstacleReportDraft";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { Button } from "@/shared/components/Button";
import { CheckboxField } from "@/shared/components/CheckboxField";
import { Notice } from "@/shared/components/Notice";
import { useAuthentication } from "../hooks/useAuthentication";
import { PasswordField } from "./PasswordField";

export function DeleteAccountSection(): React.JSX.Element {
  const authentication = useAuthentication();
  const { setAccessibilityProfiles } = usePreferences();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const isDeleting = authentication.pendingAction === "delete-account";

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!isConfirmed) return;
    const password = String(new FormData(event.currentTarget).get("deletionPassword") ?? "");
    try {
      await authentication.deleteAccount({ password });
      setAccessibilityProfiles([]);
      clearReportDraft();
      window.location.replace("/perfil?cuenta=eliminada");
    } catch {
    }
  }

  if (!isExpanded) {
    return (
      <Button
        variant="ghost"
        fullWidth
        leadingIcon={<FiTrash2 />}
        onClick={(): void => { authentication.clearError(); setIsExpanded(true); }}
      >
        Eliminar mi cuenta
      </Button>
    );
  }

  return (
    <form className="screen-stack ui-card" onSubmit={submit} aria-labelledby="delete-account-title">
      <h2 id="delete-account-title" className="section-title">Eliminar mi cuenta</h2>
      <Notice tone="danger">
        Se eliminarán tu cuenta, sesiones, necesidades guardadas, reportes, fotografías,
        valoraciones y reputación asociada. No podrás recuperarlos. También borraremos
        las necesidades y el borrador de reporte de este navegador.
      </Notice>
      <PasswordField
        id="deletion-password"
        name="deletionPassword"
        label="Confirma tu contraseña"
        autoComplete="current-password"
        required
        disabled={isDeleting}
      />
      <CheckboxField
        checked={isConfirmed}
        onChange={(event): void => setIsConfirmed(event.target.checked)}
        disabled={isDeleting}
        required
        label="Entiendo que esta eliminación es definitiva."
      />
      {authentication.errorMessage && <Notice tone="danger" role="alert">{authentication.errorMessage}</Notice>}
      <Button type="submit" isLoading={isDeleting} disabled={!isConfirmed} fullWidth>
        Eliminar definitivamente
      </Button>
      <Button variant="secondary" disabled={isDeleting} onClick={(): void => { setIsExpanded(false); setIsConfirmed(false); authentication.clearError(); }} fullWidth>
        Conservar mi cuenta
      </Button>
    </form>
  );
}
