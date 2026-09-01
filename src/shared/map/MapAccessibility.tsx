"use client";

import { useEffect, useId } from "react";
import { useMap } from "react-leaflet";

export interface MapAccessibilityProps {
  readonly label: string;
  readonly instructions?: string | undefined;
}

const keyboardInstructions =
  "Usa las flechas para desplazar el mapa y las teclas más y menos para acercar o alejar.";

export function MapAccessibility({ label, instructions }: MapAccessibilityProps): React.JSX.Element {
  const map = useMap();
  const descriptionId = useId();

  useEffect((): void => {
    const container = map.getContainer();
    container.setAttribute("role", "region");
    container.setAttribute("aria-roledescription", "mapa");
    container.setAttribute("aria-label", label);
    container.setAttribute("aria-describedby", descriptionId);
  }, [descriptionId, label, map]);

  return (
    <span id={descriptionId} className="sr-only">
      {instructions ? `${keyboardInstructions} ${instructions}` : keyboardInstructions}
    </span>
  );
}
