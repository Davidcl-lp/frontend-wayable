"use client";

import { ReactNode, useState } from "react";
import { FaAndroid, FaApple } from "react-icons/fa";
import { FiCheckCircle, FiDownload, FiMonitor } from "react-icons/fi";
import { Button } from "@/shared/components/Button";
import { useInstallPrompt } from "@/shared/hooks/useInstallPrompt";
import { joinClassNames } from "@/shared/utils/joinClassNames";

type InstallPlatform = "iphone" | "android" | "desktop";

interface InstallInstructions {
  readonly platform: InstallPlatform;
  readonly label: string;
  readonly icon: ReactNode;
  readonly browser: string;
  readonly steps: readonly ReactNode[];
}

const installInstructions: readonly InstallInstructions[] = [
  {
    platform: "iphone",
    label: "iPhone y iPad",
    icon: <FaApple />,
    browser: "Safari (desde iOS 16.4 también Chrome y Edge)",
    steps: [
      <>Abre esta página en el teléfono.</>,
      <>
        Pulsa <strong>Compartir</strong>, el cuadrado con una flecha hacia arriba.
      </>,
      <>
        Elige <strong>Añadir a pantalla de inicio</strong> y confirma con <strong>Añadir</strong>.
      </>,
      <>Abre Wayable desde su icono: se verá a pantalla completa, como una app.</>,
    ],
  },
  {
    platform: "android",
    label: "Android",
    icon: <FaAndroid />,
    browser: "Chrome, Edge o Samsung Internet",
    steps: [
      <>Abre esta página en el teléfono.</>,
      <>
        Abre el menú <strong>⋮</strong> del navegador.
      </>,
      <>
        Pulsa <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.
      </>,
      <>Wayable aparecerá junto al resto de tus aplicaciones.</>,
    ],
  },
  {
    platform: "desktop",
    label: "Ordenador",
    icon: <FiMonitor />,
    browser: "Chrome o Edge",
    steps: [
      <>
        Pulsa el icono de instalar en la barra de direcciones o usa el botón <strong>Instalar
        Wayable</strong>.
      </>,
      <>Confirma la instalación en el aviso del navegador.</>,
      <>Wayable se abrirá en su propia ventana y tendrá acceso directo en el escritorio.</>,
    ],
  },
];

const installPlatforms: readonly InstallPlatform[] = installInstructions.map(
  (instructions: InstallInstructions): InstallPlatform => instructions.platform,
);

function getInstructions(platform: InstallPlatform): InstallInstructions {
  const instructions = installInstructions.find(
    (candidate: InstallInstructions): boolean => candidate.platform === platform,
  );
  if (instructions === undefined) {
    throw new Error(`Missing install instructions for ${platform}`);
  }
  return instructions;
}

export function InstallGuide(): React.JSX.Element {
  const [selectedPlatform, setSelectedPlatform] = useState<InstallPlatform>("iphone");
  const installPrompt = useInstallPrompt();
  const selected = getInstructions(selectedPlatform);

  return (
    <div className="install-guide">
      <div className="install-guide__tabs" role="tablist" aria-label="Elige tu dispositivo">
        {installInstructions.map((instructions: InstallInstructions): React.JSX.Element => {
          const isSelected = instructions.platform === selectedPlatform;
          return (
            <button
              key={instructions.platform}
              id={`install-tab-${instructions.platform}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="install-panel"
              tabIndex={isSelected ? 0 : -1}
              className={joinClassNames("install-guide__tab", isSelected && "install-guide__tab--active")}
              onClick={(): void => setSelectedPlatform(instructions.platform)}
              onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>): void => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                const currentIndex = installPlatforms.indexOf(instructions.platform);
                const offset = event.key === "ArrowRight" ? 1 : -1;
                const nextPlatform =
                  installPlatforms[
                    (currentIndex + offset + installPlatforms.length) % installPlatforms.length
                  ] ?? instructions.platform;
                setSelectedPlatform(nextPlatform);
                document.getElementById(`install-tab-${nextPlatform}`)?.focus();
              }}
            >
              <span aria-hidden="true">{instructions.icon}</span>
              {instructions.label}
            </button>
          );
        })}
      </div>

      <div
        id="install-panel"
        className="install-guide__panel"
        role="tabpanel"
        aria-labelledby={`install-tab-${selected.platform}`}
      >
        <p className="install-guide__browser">Navegador: {selected.browser}</p>
        <ol className="install-guide__steps">
          {selected.steps.map((step: ReactNode, index: number): React.JSX.Element => (
            <li key={index}>
              <span className="install-guide__step-number" aria-hidden="true">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        {selected.platform === "desktop" && installPrompt.availability === "prompt" && (
          <Button
            size="large"
            leadingIcon={<FiDownload />}
            onClick={(): void => {
              void installPrompt.install();
            }}
          >
            Instalar Wayable
          </Button>
        )}
        {installPrompt.availability === "installed" && (
          <p className="install-guide__installed" role="status">
            <FiCheckCircle aria-hidden="true" /> Wayable ya está instalada en este dispositivo.
          </p>
        )}
      </div>
    </div>
  );
}
