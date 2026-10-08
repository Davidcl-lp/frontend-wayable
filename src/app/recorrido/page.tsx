import type { Metadata } from "next";
import { RouteOverviewScreen } from "@/modules/navigation/presentation/screens/RouteOverviewScreen";

export const metadata: Metadata = { title: "Tu recorrido" };

export default function Page(): React.JSX.Element {
  return <RouteOverviewScreen />;
}
