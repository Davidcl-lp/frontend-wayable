"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FiAlertTriangle, FiClock, FiExternalLink, FiGlobe, FiMapPin, FiNavigation, FiPhone } from "react-icons/fi";
import { MdAccessible, MdWc } from "react-icons/md";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import { LazyNavigationMap } from "@/modules/navigation/presentation/components/LazyNavigationMap";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { Button, ButtonLink } from "@/shared/components/Button";
import { IconTile } from "@/shared/components/IconTile";
import { ListItem } from "@/shared/components/ListItem";
import { Notice } from "@/shared/components/Notice";
import { DailyOpeningHours, PlaceDetails } from "../../domain/models/PlaceDetails";
import { PlaceQuestionsSection } from "../components/PlaceQuestionsSection";
import { PlaceReviewsSection } from "../components/PlaceReviewsSection";
import { usePlaceDetails } from "../hooks/usePlaceDetails";
import {
  describeDay,
  describeEntrance,
  describeIntervals,
  describeOpeningStatus,
  describeToilets,
} from "../placeDetailsText";

export interface PlaceDetailsScreenProps {
  readonly placeId: string;
}

export function PlaceDetailsScreen({ placeId }: PlaceDetailsScreenProps): React.JSX.Element {
  const state = usePlaceDetails(placeId);
  const router = useRouter();
  const header = (
    <AppHeader
      title="Lugar"
      onLeadingAction={(): void => {
        if (window.history.length > 1) router.back();
        else router.push("/sitios");
      }}
    />
  );

  if (state.status === "loading") {
    return (
      <AppScreen header={header} contentClassName="screen-stack">
        <p className="screen-note" role="status">Cargando la información del lugar…</p>
      </AppScreen>
    );
  }

  if (state.status !== "loaded") {
    return (
      <AppScreen header={header} contentClassName="screen-stack">
        <Notice tone="warning" title={state.status === "not-found" ? "No encontramos este lugar" : "No se pudo cargar el lugar"} role="alert">
          {state.status === "not-found"
            ? "Puede que se haya eliminado del mapa. Prueba a buscarlo de nuevo."
            : "Revisa tu conexión e inténtalo dentro de un momento."}
        </Notice>
        <ButtonLink href="/explorar" variant="secondary" size="large" fullWidth>Volver a Explorar</ButtonLink>
      </AppScreen>
    );
  }

  return <PlaceCard place={state.place} header={header} />;
}

interface PlaceCardProps {
  readonly place: PlaceDetails;
  readonly header: React.ReactNode;
}

function PlaceCard({ place, header }: PlaceCardProps): React.JSX.Element {
  const router = useRouter();
  const { controller } = useNavigationSession();
  const location = new MapLocation({
    id: `place-${place.id}`,
    label: place.name,
    address: place.address ?? place.category ?? "Lugar del mapa",
    coordinate: place.coordinate,
    source: "search",
    placeId: place.id,
  });
  const [elementType, elementId] = place.id.split("-");

  function planRouteHere(): void {
    controller.selectLocation("destination", location);
    router.push("/planificar");
  }

  return (
    <AppScreen
      header={header}
      contentClassName="screen-stack place-card"
      footer={
        <Button size="large" fullWidth leadingIcon={<FiNavigation />} onClick={planRouteHere}>
          Cómo llegar
        </Button>
      }
    >
      {place.photo !== null && (
        <figure className="place-card__photo">
          <div className="place-card__photo-frame">
            <Image
              src={place.photo.imageUrl}
              alt={`Foto de ${place.name}`}
              fill
              sizes="(min-width: 768px) 640px, 100vw"
            />
          </div>
          <figcaption>
            <a className="text-link" href={place.photo.sourcePageUrl} target="_blank" rel="noopener noreferrer">
              Foto{place.photo.author === undefined ? "" : `: ${place.photo.author}`}
              {place.photo.license === undefined ? "" : ` · ${place.photo.license}`} · Wikimedia Commons
            </a>
          </figcaption>
        </figure>
      )}

      <header className="ui-page-intro">
        {place.category !== undefined && <span className="ui-page-intro__eyebrow">{place.category}</span>}
        <h1>{place.name}</h1>
        {place.address !== undefined && <p>{place.address}</p>}
      </header>

      <section className="place-card__section" aria-labelledby="place-accessibility">
        <h2 id="place-accessibility" className="section-title">Accesibilidad</h2>
        <AccessibilityRow icon={<MdAccessible />} line={describeEntrance(place.accessibility.entrance)} />
        <AccessibilityRow icon={<MdWc />} line={describeToilets(place.accessibility.toilets)} />
        {place.accessibility.description !== undefined && (
          <p className="screen-note">{place.accessibility.description}</p>
        )}
      </section>

      <PlaceQuestionsSection placeId={place.id} profiles={controller.accessibilityProfiles} />

      <PlaceReviewsSection placeId={place.id} placeName={place.name} />

      {place.openingHours !== null && <OpeningHoursSection place={place} />}

      {(place.phone !== undefined || place.website !== undefined) && (
        <section className="place-card__section" aria-labelledby="place-contact">
          <h2 id="place-contact" className="section-title">Contacto</h2>
          {place.phone !== undefined && (
            <a className="place-card__link" href={`tel:${place.phone.replace(/\s+/g, "")}`}>
              <ListItem leading={<IconTile icon={<FiPhone />} size="small" />} title={place.phone} description="Llamar" />
            </a>
          )}
          {place.website !== undefined && (
            <a className="place-card__link" href={place.website} target="_blank" rel="noopener noreferrer">
              <ListItem
                leading={<IconTile icon={<FiGlobe />} size="small" />}
                title={new URL(place.website).hostname.replace(/^www\./, "")}
                description="Abrir la web (nueva pestaña)"
                trailing={<FiExternalLink aria-hidden="true" />}
              />
            </a>
          )}
        </section>
      )}

      <div className="map-card place-card__map">
        <LazyNavigationMap
          label={`Mapa con la ubicación de ${place.name}`}
          origin={null}
          destination={location}
          routePath={null}
          focusRequest={{ coordinate: place.coordinate, zoom: 17 }}
          showZoomControl={false}
        />
      </div>

      <p className="screen-note">
        <FiMapPin aria-hidden="true" /> Datos de OpenStreetMap.{" "}
        <a
          className="text-link"
          href={`https://www.openstreetmap.org/${elementType}/${elementId}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          ¿Falta algo o está mal? Puedes completarlo en OpenStreetMap
        </a>
        .
      </p>
    </AppScreen>
  );
}

interface AccessibilityRowProps {
  readonly icon: React.ReactNode;
  readonly line: ReturnType<typeof describeEntrance>;
}

function AccessibilityRow({ icon, line }: AccessibilityRowProps): React.JSX.Element {
  return (
    <ListItem
      leading={<IconTile icon={icon} tone={line.tone} size="small" />}
      title={line.text}
    />
  );
}

function OpeningHoursSection({ place }: { readonly place: PlaceDetails }): React.JSX.Element {
  const schedule = place.openingHours!;
  const status = describeOpeningStatus(schedule);

  return (
    <section className="place-card__section" aria-labelledby="place-hours">
      <h2 id="place-hours" className="section-title">Horario</h2>
      <div className="place-card__status">
        <Badge tone={status.tone} icon={<FiClock />}>{status.label}</Badge>
        {status.detail !== undefined && <span>{status.detail}</span>}
      </div>
      {schedule.isInterpreted ? (
        <dl className="place-card__hours">
          {schedule.days.map((day: DailyOpeningHours, index: number): React.JSX.Element => (
            <div key={day.date} className={index === 0 ? "place-card__hours-today" : undefined}>
              <dt>{describeDay(day, index)}</dt>
              <dd>{describeIntervals(day.intervals)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="screen-note">{schedule.raw}</p>
      )}
      <p className="screen-note">
        <FiAlertTriangle aria-hidden="true" /> Los horarios pueden cambiar en festivos o temporadas. Confírmalo antes de ir.
      </p>
    </section>
  );
}
