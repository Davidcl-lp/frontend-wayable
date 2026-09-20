"use client";

import { FiCheck, FiMap, FiPlus } from "react-icons/fi";
import { AppScreen } from "@/shared/components/AppScreen";
import { ButtonLink } from "@/shared/components/Button";
import { PageIntro } from "@/shared/components/PageIntro";

const nextSteps: readonly string[] = [
  "Otras personas indican si sigue ahí, si ya no está o si la información es incorrecta.",
  "Con confirmaciones independientes se verifica y las rutas lo evitan cuando no sea compatible con el perfil.",
  "Tu reputación mejora cuando se verifica. Si después se resuelve, no te penaliza.",
];

export function ObstaclePublishedScreen(): React.JSX.Element {
  return (
    <AppScreen showTabs contentClassName="screen-stack screen-stack--spacious">
      <span className="screen-hero-icon screen-hero-icon--success" aria-hidden="true">
        <FiCheck />
      </span>
      <PageIntro
        title="Gracias por abrir camino."
        description="Tu obstáculo ya aparece en el mapa como pendiente de confirmar."
      />
      <section className="ui-card ui-card--surface next-steps" aria-labelledby="next-steps-title">
        <h2 id="next-steps-title" className="section-title">Qué pasa ahora</h2>
        <ol className="numbered-steps">
          {nextSteps.map((step: string): React.JSX.Element => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <ButtonLink href="/comunidad" size="large" fullWidth leadingIcon={<FiMap />}>
        Ver en el mapa
      </ButtonLink>
      <ButtonLink href="/comunidad/reportar" size="large" fullWidth variant="secondary" leadingIcon={<FiPlus />}>
        Reportar otro obstáculo
      </ButtonLink>
    </AppScreen>
  );
}
