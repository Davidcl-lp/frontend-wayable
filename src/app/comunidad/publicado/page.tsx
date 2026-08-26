import type { Metadata } from "next";
import { ObstaclePublishedScreen } from "@/modules/community/presentation/screens/ObstaclePublishedScreen";

export const metadata: Metadata = { title: "Obstáculo publicado" };

export default function Page(): React.JSX.Element {
  return <ObstaclePublishedScreen />;
}
