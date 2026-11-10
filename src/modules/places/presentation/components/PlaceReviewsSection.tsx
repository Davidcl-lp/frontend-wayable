"use client";

import { FormEvent, useRef, useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { AccessibilityRatingValue } from "@/shared/accessibilityRatingScale";
import { AccessibilityRating, AccessibilityRatingInput } from "@/shared/components/AccessibilityRating";
import { Button, ButtonLink } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { TextAreaField } from "@/shared/components/TextAreaField";
import { maximumReviewCommentLength, PlaceReview } from "../../domain/models/PlaceReview";
import { usePlaceReviews } from "../hooks/usePlaceReviews";

const dateFormatter = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });
const averageFormatter = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export interface PlaceReviewsSectionProps {
  readonly placeId: string;
  readonly placeName: string;
}

export function PlaceReviewsSection({ placeId, placeName }: PlaceReviewsSectionProps): React.JSX.Element {
  const authentication = useAuthentication();
  const reviews = usePlaceReviews(placeId);
  const [isEditing, setIsEditing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const loginHref = `/login?volver=${encodeURIComponent(`/lugar/${placeId}`)}`;
  const showForm =
    authentication.status === "authenticated" && (reviews.ownReview === null || isEditing);

  return (
    <section className="place-card__section" aria-labelledby="place-reviews">
      <h2 id="place-reviews" className="section-title">Opiniones sobre la accesibilidad</h2>

      {reviews.status === "unavailable" && (
        <Notice tone="warning" role="status">No se pudieron cargar las opiniones.</Notice>
      )}

      {reviews.status === "ready" && (
        <div className="place-reviews__summary">
          {reviews.summary.averageRating === null ? (
            <span>Todavía nadie ha valorado la accesibilidad de este sitio.</span>
          ) : (
            <>
              <AccessibilityRating value={reviews.summary.averageRating} />
              <span className="place-reviews__average" aria-hidden="true">
                {averageFormatter.format(reviews.summary.averageRating)}
              </span>
              <span>
                {reviews.summary.reviewCount === 1 ? "1 opinión" : `${reviews.summary.reviewCount} opiniones`}
              </span>
            </>
          )}
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">{statusMessage ?? ""}</p>

      {authentication.status === "unauthenticated" && (
        <Notice tone="brand" title="¿Has estado aquí?">
          <ButtonLink href={loginHref} variant="secondary" size="medium">
            Inicia sesión para valorar este sitio
          </ButtonLink>
        </Notice>
      )}

      {authentication.status === "authenticated" && reviews.ownReview !== null && !isEditing && (
        <OwnReview
          review={reviews.ownReview}
          onEdit={(): void => {
            setStatusMessage(null);
            setIsEditing(true);
          }}
          onDelete={async (): Promise<void> => {
            await reviews.deleteOwn();
            setStatusMessage("Tu opinión se ha borrado.");
          }}
        />
      )}

      {showForm && (
        <ReviewForm
          key={reviews.ownReview?.id ?? "new"}
          placeName={placeName}
          initialReview={reviews.ownReview}
          onCancel={reviews.ownReview === null ? undefined : (): void => setIsEditing(false)}
          onSubmit={async (rating: AccessibilityRatingValue, comment: string): Promise<void> => {
            const wasEditing = reviews.ownReview !== null;
            await reviews.saveOwn({ rating, comment });
            setIsEditing(false);
            setStatusMessage(wasEditing ? "Tu opinión se ha actualizado." : "Gracias. Tu opinión se ha publicado.");
          }}
        />
      )}

      {reviews.reviews.length > 0 && (
        <ul className="place-reviews__list">
          {reviews.reviews.map((review: PlaceReview): React.JSX.Element => (
            <li key={review.id} className="place-review">
              <ReviewBody review={review} />
            </li>
          ))}
        </ul>
      )}

      {reviews.hasMore && (
        <Button
          variant="secondary"
          fullWidth
          isLoading={reviews.isLoadingMore}
          onClick={(): void => {
            void reviews.loadMore();
          }}
        >
          Ver más opiniones
        </Button>
      )}
    </section>
  );
}

function ReviewBody({ review }: { readonly review: PlaceReview }): React.JSX.Element {
  const wasEdited = review.updatedAt.getTime() - review.createdAt.getTime() > 60_000;
  return (
    <>
      <div className="place-review__header">
        <span className="place-review__author">{review.authorDisplayName}</span>
        <AccessibilityRating value={review.rating} size="small" />
        <span className="place-review__date">
          {dateFormatter.format(review.updatedAt)}
          {wasEdited ? " · editada" : ""}
        </span>
      </div>
      {review.comment !== null && <p className="place-review__comment">{review.comment}</p>}
    </>
  );
}

interface OwnReviewProps {
  readonly review: PlaceReview;
  onEdit(): void;
  onDelete(): Promise<void>;
}

function OwnReview({ review, onEdit, onDelete }: OwnReviewProps): React.JSX.Element {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmDelete(): Promise<void> {
    setIsDeleting(true);
    setError(null);
    try {
      await onDelete();
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error ? deleteError.message : "No se pudo borrar tu opinión.");
      setIsDeleting(false);
      setIsConfirming(false);
    }
  }

  return (
    <div className="place-review-form" aria-label="Tu opinión">
      <h3 className="section-title">Tu opinión</h3>
      <ReviewBody review={review} />
      {error !== null && <Notice tone="danger" role="alert">{error}</Notice>}
      <div className="place-review-form__actions">
        {isConfirming ? (
          <>
            <Button variant="primary" isLoading={isDeleting} onClick={(): void => { void confirmDelete(); }}>
              Sí, borrar mi opinión
            </Button>
            <Button variant="secondary" disabled={isDeleting} onClick={(): void => setIsConfirming(false)}>
              Cancelar
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" leadingIcon={<FiEdit2 />} onClick={onEdit}>Editar</Button>
            <Button variant="ghost" leadingIcon={<FiTrash2 />} onClick={(): void => setIsConfirming(true)}>
              Borrar
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

interface ReviewFormProps {
  readonly placeName: string;
  readonly initialReview: PlaceReview | null;
  readonly onCancel: (() => void) | undefined;
  onSubmit(rating: AccessibilityRatingValue, comment: string): Promise<void>;
}

function ReviewForm({ placeName, initialReview, onCancel, onSubmit }: ReviewFormProps): React.JSX.Element {
  const [rating, setRating] = useState<AccessibilityRatingValue | null>(initialReview?.rating ?? null);
  const [comment, setComment] = useState(initialReview?.comment ?? "");
  const [ratingError, setRatingError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (rating === null) {
      setRatingError("Elige cuántas estrellas le das a la accesibilidad.");
      formRef.current?.querySelector<HTMLInputElement>("input[type=radio]")?.focus();
      return;
    }
    setRatingError(undefined);
    setSubmitError(null);
    setIsSaving(true);
    try {
      await onSubmit(rating, comment);
    } catch (error: unknown) {
      setSubmitError(error instanceof Error ? error.message : "No se pudo guardar tu opinión.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form ref={formRef} className="place-review-form" onSubmit={handleSubmit} noValidate>
      <h3 className="section-title">{initialReview === null ? "Valora este sitio" : "Edita tu opinión"}</h3>
      <AccessibilityRatingInput
        name="place-review-rating"
        legend={`¿Qué tal es la accesibilidad de ${placeName}?`}
        value={rating}
        {...(ratingError === undefined ? {} : { error: ratingError })}
        onChange={(value: AccessibilityRatingValue): void => {
          setRating(value);
          setRatingError(undefined);
        }}
      />
      <TextAreaField
        id="place-review-comment"
        label="Comentario (opcional)"
        hint="Cuenta qué te encontraste: rampas, escalones, puertas, aseos… Será público con tu nombre. No incluyas datos de salud ni de otras personas."
        value={comment}
        maxLength={maximumReviewCommentLength}
        rows={4}
        onChange={(event): void => setComment(event.currentTarget.value)}
      />
      {submitError !== null && <Notice tone="danger" role="alert">{submitError}</Notice>}
      <div className="place-review-form__actions">
        <Button type="submit" isLoading={isSaving}>
          {initialReview === null ? "Publicar opinión" : "Guardar cambios"}
        </Button>
        {onCancel !== undefined && (
          <Button variant="secondary" disabled={isSaving} onClick={onCancel}>Cancelar</Button>
        )}
      </div>
    </form>
  );
}
