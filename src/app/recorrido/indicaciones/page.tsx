import type { Metadata } from "next";
import { RouteDirectionsScreen } from "@/modules/navigation/presentation/screens/RouteDirectionsScreen";

export const metadata: Metadata = { title: "Indicaciones" };

export default function Page(): React.JSX.Element {
  return <RouteDirectionsScreen />;
}
