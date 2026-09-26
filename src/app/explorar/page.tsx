import type { Metadata } from "next";
import { ExploreScreen } from "@/modules/navigation/presentation/screens/ExploreScreen";

export const metadata: Metadata = { title: "Explorar", alternates: { canonical: "/explorar" } };

export default function Page(): React.JSX.Element {
  return <ExploreScreen />;
}
