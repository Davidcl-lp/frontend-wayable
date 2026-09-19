"use client";

import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import "maplibre-gl/dist/maplibre-gl.css";
import { baseMapStyle } from "@/shared/config/baseMapStyle";

export function VectorBaseLayer(): null {
  const map = useMap();

  useEffect((): (() => void) => {
    const layer = maplibreGL({
      style: baseMapStyle.styleUrl,
      attributionControl: { customAttribution: baseMapStyle.attribution },
    }).addTo(map);
    return (): void => {
      layer.remove();
    };
  }, [map]);

  return null;
}
