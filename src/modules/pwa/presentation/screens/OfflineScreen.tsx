import { FiWifiOff } from "react-icons/fi";
import { AppScreen } from "@/shared/components/AppScreen";
import { IconTile } from "@/shared/components/IconTile";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { RetryConnectionButton } from "../components/RetryConnectionButton";

export function OfflineScreen(): React.JSX.Element {
  return (
    <AppScreen footer={<RetryConnectionButton />}>
      <IconTile icon={<FiWifiOff />} tone="brand" size="large" shape="circle" />
      <PageIntro
        eyebrow="Sin conexión"
        title="No hay conexión a internet."
        description="Comprueba tu conexión y vuelve a intentarlo."
      />
      <Notice tone="warning" title="Las rutas necesitan conexión">
        <p>
          Para calcular rutas, buscar lugares y ver obstáculos actualizados,
          Wayable necesita conexión a internet.
        </p>
      </Notice>
    </AppScreen>
  );
}
