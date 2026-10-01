import type { Metadata } from "next";
import { WelcomeScreen } from "@/modules/preferences/presentation/screens/WelcomeScreen";

export const metadata: Metadata = { title: "Bienvenida" };

export default function Page(): React.JSX.Element {
  return <WelcomeScreen />;
}
