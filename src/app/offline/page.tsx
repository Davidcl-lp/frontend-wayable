import type { Metadata } from "next";
import { OfflineScreen } from "@/modules/pwa/presentation/screens/OfflineScreen";

export const metadata: Metadata = { title: "Sin conexión" };

export default function Page(): React.JSX.Element {
  return <OfflineScreen />;
}
