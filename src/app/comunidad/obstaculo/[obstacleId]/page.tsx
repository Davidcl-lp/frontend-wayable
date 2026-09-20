import type { Metadata } from "next";
import { ObstacleDetailScreen } from "@/modules/community/presentation/screens/ObstacleDetailScreen";

export const metadata: Metadata = { title: "Obstáculo" };

interface ObstaclePageProps {
  readonly params: Promise<{ readonly obstacleId: string }>;
}

export default async function ObstaclePage({ params }: ObstaclePageProps): Promise<React.JSX.Element> {
  const { obstacleId } = await params;
  return <ObstacleDetailScreen obstacleId={obstacleId} />;
}
