import type { Metadata } from "next";
import { ReportObstacleScreen } from "@/modules/community/presentation/screens/ReportObstacleScreen";

export const metadata: Metadata = { title: "Reportar obstáculo" };

export default function Page(): React.JSX.Element {
  return <ReportObstacleScreen />;
}
