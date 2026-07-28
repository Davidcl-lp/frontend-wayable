import { ReactNode } from "react";
import { FaWheelchair } from "react-icons/fa";
import { FiSliders } from "react-icons/fi";
import {
  FaBrain,
  FaEarListen,
  FaEyeLowVision,
  FaPersonWalkingWithCane,
} from "react-icons/fa6";
import { AccessibilityProfileType } from "../domain/models/AccessibilityProfile";

export const accessibilityProfileIcons: Readonly<Record<AccessibilityProfileType, ReactNode>> = {
  wheelchair: <FaWheelchair />,
  reduced_mobility: <FaPersonWalkingWithCane />,
  visual_impairment: <FaEyeLowVision />,
  hearing_impairment: <FaEarListen />,
  cognitive_disability: <FaBrain />,
};

export function getAccessibilityNeedsIcon(
  profiles: readonly AccessibilityProfileType[],
): ReactNode {
  const [firstProfile] = profiles;
  return firstProfile === undefined ? <FiSliders /> : accessibilityProfileIcons[firstProfile];
}
