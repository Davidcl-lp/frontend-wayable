import type { Metadata } from "next";
import { ShareRouteScreen } from "@/modules/navigation/presentation/screens/ShareRouteScreen";

export const metadata: Metadata = { title: "Compartir ruta" };

export default function Page(): React.JSX.Element {
  return <ShareRouteScreen />;
}
