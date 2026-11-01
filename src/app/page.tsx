import type { Metadata } from "next";
import { HomeEntry } from "@/modules/landing/presentation/components/HomeEntry";
import { LandingScreen } from "@/modules/landing/presentation/screens/LandingScreen";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage(): React.JSX.Element {
  return <HomeEntry landing={<LandingScreen />} />;
}
