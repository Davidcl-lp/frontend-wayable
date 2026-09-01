"use client";

import { useContext } from "react";
import { CommunityContext } from "../context/CommunityProvider";
import { CommunityController } from "./useCommunityController";

export function useCommunity(): CommunityController {
  const controller = useContext(CommunityContext);

  if (controller === undefined) {
    throw new Error("useCommunity must be used inside CommunityProvider.");
  }

  return controller;
}
