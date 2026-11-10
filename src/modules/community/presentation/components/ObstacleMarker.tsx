import { PhysicalObstacle } from "../../domain/models/CommunityModels";
import { obstacleTypeIcons } from "../obstaclePresentation";

export interface ObstacleMarkerProps {
  readonly obstacle: Pick<PhysicalObstacle, "type" | "status">;
}

export function ObstacleMarker({ obstacle }: ObstacleMarkerProps): React.JSX.Element {
  const TypeIcon = obstacleTypeIcons[obstacle.type];

  return (
    <span
      className={`community-marker community-marker--${obstacle.status} community-marker--static`}
      aria-hidden="true"
    >
      <TypeIcon />
    </span>
  );
}
