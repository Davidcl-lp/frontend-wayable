import type { Metadata } from "next";
import { CommunityMapScreen } from "@/modules/community/presentation/screens/CommunityMapScreen";

export const metadata: Metadata = { title: "Comunidad" };

export default function Page(): React.JSX.Element {
  return <CommunityMapScreen />;
}
