import { TbRoute } from "react-icons/tb";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { ButtonLink } from "@/shared/components/Button";
import { PageIntro } from "@/shared/components/PageIntro";

export interface MissingRouteStateProps {
  readonly screenTitle: string;
}

export function MissingRouteState({ screenTitle }: MissingRouteStateProps): React.JSX.Element {
  return (
    <AppScreen
      showTabs
      header={<AppHeader title={screenTitle} backHref="/explorar" />}
      contentClassName="screen-stack screen-stack--spacious"
    >
      <span className="screen-hero-icon" aria-hidden="true">
        <TbRoute />
      </span>
      <PageIntro
        title="Todavía no hay un recorrido."
        description="Elige un origen y un destino para ver la ruta adaptada a tus necesidades."
      />
      <ButtonLink href="/planificar" size="large" fullWidth>
        Planificar una ruta
      </ButtonLink>
    </AppScreen>
  );
}
