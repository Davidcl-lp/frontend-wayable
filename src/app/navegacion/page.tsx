import type { Metadata } from "next";
import { RouteMapScreen } from "@/modules/navigation/presentation/screens/RouteMapScreen";

export const metadata: Metadata = { title: "Mapa del recorrido" };

export default function Page(): React.JSX.Element {
  return <RouteMapScreen />;
}
