"use client";

import { FiX } from "react-icons/fi";
import { AccessibilityRating } from "@/shared/components/AccessibilityRating";
import { ButtonLink } from "@/shared/components/Button";
import { IconButton } from "@/shared/components/IconButton";
import { SelectedPlace } from "../hooks/useSelectedPlace";

const averageFormatter = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export interface PlaceMapPreviewProps {
  readonly place: SelectedPlace;
  onClose(): void;
}

export function PlaceMapPreview({ place, onClose }: PlaceMapPreviewProps): React.JSX.Element {
  const summary = place.summary;
  const isRated = summary !== null && summary.averageRating !== null;

  return (
    <article className="place-map-preview" aria-labelledby="place-map-preview-title" aria-live="polite">
      <div className="place-map-preview__header">
        <div className="place-map-preview__title">
          {place.category !== null && <span className="ui-page-intro__eyebrow">{place.category}</span>}
          <h3 id="place-map-preview-title">{place.name}</h3>
        </div>
        <IconButton label="Cerrar la tarjeta del sitio" icon={<FiX />} appearance="transparent" size="small" onClick={onClose} />
      </div>

      {summary === null ? (
        <p className="screen-note">Buscando opiniones…</p>
      ) : isRated ? (
        <p className="place-map-preview__rating">
          <AccessibilityRating value={summary.averageRating ?? 0} size="small" />
          <strong aria-hidden="true">{averageFormatter.format(summary.averageRating ?? 0)}</strong>
          <span>{summary.reviewCount === 1 ? "1 opinión" : `${summary.reviewCount} opiniones`}</span>
        </p>
      ) : (
        <p className="place-map-preview__rating">
          <span aria-hidden="true"><AccessibilityRating value={0} size="small" /></span>
          <span>Sin opiniones todavía. ¡Sé el primero en valorarlo!</span>
        </p>
      )}

      <ButtonLink href={`/lugar/${place.placeId}`} size="medium" fullWidth>
        {isRated ? "Ver ficha y opiniones" : "Ver ficha y valorar"}
      </ButtonLink>
    </article>
  );
}
