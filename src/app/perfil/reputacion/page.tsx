import type { Metadata } from "next";
import { ReputationScreen } from "@/modules/community/presentation/screens/ReputationScreen";

export const metadata: Metadata = { title: "Reputación comunitaria" };

export default function Page(): React.JSX.Element {
  return <ReputationScreen />;
}
