"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ReactNode, useState } from "react";
import { FiCheck, FiChevronRight, FiClock, FiMapPin, FiSearch } from "react-icons/fi";
import {
  MdAccessible,
  MdAccountBalance,
  MdHotel,
  MdLocalHospital,
  MdMuseum,
  MdPark,
  MdPlace,
  MdRestaurant,
  MdShoppingBag,
  MdWc,
} from "react-icons/md";
import { AccessibilityRating } from "@/shared/components/AccessibilityRating";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { Brand } from "@/shared/components/Brand";
import { Button } from "@/shared/components/Button";
import { ChoiceGroup, ChoiceOption } from "@/shared/components/ChoiceGroup";
import { IconTile } from "@/shared/components/IconTile";
import { Notice } from "@/shared/components/Notice";
import { PageIntro } from "@/shared/components/PageIntro";
import { SelectField, SelectOption } from "@/shared/components/SelectField";
import { TextField } from "@/shared/components/TextField";
import {
  NearbyPlace,
  PlaceCategoryGroup,
  placeCategoryGroupLabels,
  placeCategoryGroups,
} from "../../domain/models/NearbyPlace";
import {
  applyPlaceListFilters,
  defaultPlaceListFilters,
  hasActivePlaceListFilters,
  PlaceListFilters,
  PlaceListSort,
} from "../../domain/placeListFilters";
import { useNearbyPlaces } from "../hooks/useNearbyPlaces";
import { useWiderPlaceSearch, WiderPlaceSearchState } from "../hooks/useWiderPlaceSearch";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";

type GroupChoice = PlaceCategoryGroup | "all";

const groupOptions: readonly ChoiceOption<GroupChoice>[] = [
  { value: "all", label: "Todos" },
  ...placeCategoryGroups.map((group: PlaceCategoryGroup): ChoiceOption<GroupChoice> => ({
    value: group,
    label: placeCategoryGroupLabels[group],
  })),
];

const sortOptions: readonly SelectOption<PlaceListSort>[] = [
  { value: "distance", label: "Más cerca" },
  { value: "rating", label: "Mejor valorados" },
];

const groupIcons: Readonly<Record<PlaceCategoryGroup, React.ReactNode>> = {
  food: <MdRestaurant />,
  health: <MdLocalHospital />,
  shopping: <MdShoppingBag />,
  culture: <MdMuseum />,
  leisure: <MdPark />,
  services: <MdAccountBalance />,
  lodging: <MdHotel />,
  toilets: <MdWc />,
};

const groupSlugs: Readonly<Record<PlaceCategoryGroup, string>> = {
  food: "comer",
  health: "salud",
  shopping: "compras",
  culture: "cultura",
  leisure: "ocio",
  services: "servicios",
  lodging: "alojamiento",
  toilets: "aseos",
};

interface ListSelection {
  readonly group: GroupChoice;
  readonly filters: PlaceListFilters;
}

function readSelection(params: URLSearchParams): ListSelection {
  const slug = params.get("tipo");
  const group = placeCategoryGroups.find((candidate: PlaceCategoryGroup): boolean => groupSlugs[candidate] === slug);
  return {
    group: group ?? "all",
    filters: {
      ...defaultPlaceListFilters,
      accessibleOnly: params.get("accesible") === "1",
      openOnly: params.get("abierto") === "1",
      sort: params.get("orden") === "valoracion" ? "rating" : "distance",
    },
  };
}

function selectionUrl({ group, filters }: ListSelection): string {
  const params = new URLSearchParams();
  if (group !== "all") params.set("tipo", groupSlugs[group]);
  if (filters.accessibleOnly) params.set("accesible", "1");
  if (filters.openOnly) params.set("abierto", "1");
  if (filters.sort === "rating") params.set("orden", "valoracion");
  const query = params.toString();
  return query.length === 0 ? "/sitios" : `/sitios?${query}`;
}

const pageSize = 20;
const kilometreFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });
const ratingFormatter = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function formatDistance(meters: number): string {
  return meters < 1_000 ? `${Math.round(meters / 10) * 10} m` : `${kilometreFormatter.format(meters / 1_000)} km`;
}

export function PlacesListScreen(): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [initialSelection] = useState((): ListSelection => readSelection(new URLSearchParams(searchParams.toString())));
  const [group, setGroup] = useState<GroupChoice>(initialSelection.group);
  const [filters, setFilters] = useState<PlaceListFilters>(initialSelection.filters);
  const [visibleCount, setVisibleCount] = useState(pageSize);

  function remember(selection: ListSelection): void {
    router.replace(selectionUrl(selection), { scroll: false });
  }
  const nearby = useNearbyPlaces(group === "all" ? null : group);
  const filtered = applyPlaceListFilters(nearby.places, filters);
  const visible = filtered.slice(0, visibleCount);
  const widerSearch = useWiderPlaceSearch(filters.text);
  const listedPlaceIds = new Set(nearby.places.map((place: NearbyPlace): string => place.placeId));
  const widerResults = widerSearch.results.filter(
    (location: MapLocation): boolean => location.placeId !== undefined && !listedPlaceIds.has(location.placeId),
  );
  const isSearchingWider = widerSearch.status !== "idle";

  function updateFilters(change: Partial<PlaceListFilters>): void {
    const next: PlaceListFilters = { ...filters, ...change };
    setFilters(next);
    setVisibleCount(pageSize);
    if (!("text" in change && Object.keys(change).length === 1)) remember({ group, filters: next });
  }

  const resultsTitle =
    nearby.status !== "ready"
      ? "Buscando sitios…"
      : filtered.length === 1
        ? "1 sitio"
        : `${filtered.length} sitios`;

  return (
    <AppScreen
      showTabs
      header={
        <header className="app-brand-header">
          <Brand />
        </header>
      }
      contentClassName="screen-stack places-list"
    >
      <PageIntro
        title="Sitios"
        description={
          nearby.center.kind === "fallback"
            ? "Sitios cerca del centro de Las Palmas de Gran Canaria."
            : "Sitios a menos de 1 km de ti, del más cercano al más lejano."
        }
      />

      {nearby.center.kind === "fallback" && (
        <Notice tone="neutral" role="status">
          <p>{nearby.center.reason} Te mostramos el centro de Las Palmas.</p>
          <Button variant="secondary" size="medium" leadingIcon={<FiMapPin />} onClick={nearby.locate}>
            Usar mi ubicación
          </Button>
        </Notice>
      )}

      <section className="places-list__filters" aria-label="Filtros">
        <ChoiceGroup<GroupChoice>
          name="place-group"
          legend="Tipo de sitio"
          options={groupOptions}
          value={group}
          layout="wrap"
          className="places-list__groups"
          onChange={(value: GroupChoice): void => {
            setGroup(value);
            setVisibleCount(pageSize);
            remember({ group: value, filters });
          }}
        />
        <TextField
          label="Buscar un sitio"
          hideLabel
          placeholder="Buscar un sitio por nombre"
          type="search"
          leadingIcon={<FiSearch />}
          value={filters.text}
          onChange={(event: React.ChangeEvent<HTMLInputElement>): void => updateFilters({ text: event.target.value })}
        />
        <div className="places-list__toggles" role="group" aria-label="Mostrar solo">
          <FilterToggle
            icon={<MdAccessible />}
            label="Accesible en silla"
            pressed={filters.accessibleOnly}
            onToggle={(): void => updateFilters({ accessibleOnly: !filters.accessibleOnly })}
          />
          <FilterToggle
            icon={<FiClock />}
            label="Abierto ahora"
            pressed={filters.openOnly}
            onToggle={(): void => updateFilters({ openOnly: !filters.openOnly })}
          />
        </div>
      </section>

      <section className="places-list__results" aria-labelledby="places-results-title" aria-busy={nearby.status === "loading"}>
        <div className="places-list__results-header">
          <h2 id="places-results-title" className="section-title" aria-live="polite">{resultsTitle}</h2>
          <SelectField<PlaceListSort>
            label="Ordenar"
            hideLabel
            options={sortOptions}
            value={filters.sort}
            containerClassName="places-list__sort"
            onValueChange={(sort: PlaceListSort): void => updateFilters({ sort })}
          />
        </div>

        {nearby.status === "error" && (
          <Notice tone="warning" role="alert" title="No se pudieron cargar los sitios">
            <p>{nearby.errorMessage}</p>
            <Button variant="secondary" size="medium" onClick={nearby.retry}>Reintentar</Button>
          </Notice>
        )}

        {nearby.status === "ready" && filtered.length === 0 && isSearchingWider && (
          <p className="screen-note">Ninguno cerca con ese nombre.</p>
        )}

        {nearby.status === "ready" && filtered.length === 0 && !isSearchingWider && (
          <Notice tone="neutral" title="No hay sitios que encajen">
            {hasActivePlaceListFilters(filters) ? (
              <Button variant="secondary" size="medium" onClick={(): void => updateFilters(defaultPlaceListFilters)}>
                Quitar los filtros
              </Button>
            ) : (
              <p>No encontramos sitios de este tipo cerca. Prueba con otra categoría.</p>
            )}
          </Notice>
        )}

        {visible.length > 0 && (
          <ul className="places-list__items">
            {visible.map((place: NearbyPlace): React.JSX.Element => (
              <li key={place.placeId}>
                <PlaceRow place={place} />
              </li>
            ))}
          </ul>
        )}

        {filtered.length > visible.length && (
          <Button variant="secondary" fullWidth onClick={(): void => setVisibleCount(visibleCount + pageSize)}>
            Ver más sitios ({filtered.length - visible.length})
          </Button>
        )}

        {isSearchingWider && (
          <WiderResults
            search={widerSearch}
            results={widerResults}
            center={nearby.center.kind === "locating" ? null : nearby.center.coordinate}
          />
        )}

        {nearby.status === "ready" && (
          <p className="screen-note">
            Datos de OpenStreetMap y valoraciones de la comunidad de Wayable.
          </p>
        )}
      </section>
    </AppScreen>
  );
}

interface WiderResultsProps {
  readonly search: WiderPlaceSearchState;
  readonly results: readonly MapLocation[];
  readonly center: GeoCoordinate | null;
}

function WiderResults({ search, results, center }: WiderResultsProps): React.JSX.Element {
  return (
    <section className="places-list__wider" aria-labelledby="places-wider-title" aria-busy={search.status === "searching"}>
      <h3 id="places-wider-title" className="places-list__wider-title">En otras zonas</h3>
      {search.status === "searching" && <p className="screen-note" role="status">Buscando en todo el mapa…</p>}
      {search.status === "error" && <p className="screen-note" role="status">No se pudo buscar fuera de tu zona.</p>}
      {search.status === "ready" && results.length === 0 && (
        <p className="screen-note" role="status">No hay más sitios con ese nombre.</p>
      )}
      {results.length > 0 && (
        <ul className="places-list__items">
          {results.map((location: MapLocation): React.JSX.Element => (
            <li key={location.id}>
              <Link href={`/lugar/${location.placeId}`} className="place-row">
                <IconTile icon={<MdPlace />} size="medium" tone="neutral" />
                <span className="place-row__copy">
                  <strong className="place-row__name">{location.label}</strong>
                  <span className="place-row__meta">
                    {[location.address, center === null ? null : formatDistance(center.distanceTo(location.coordinate))]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <FiChevronRight className="place-row__chevron" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PlaceRow({ place }: { readonly place: NearbyPlace }): React.JSX.Element {
  const average = place.reviewSummary.averageRating;

  return (
    <Link href={`/lugar/${place.placeId}`} className="place-row">
      <IconTile icon={groupIcons[place.group] ?? <MdPlace />} size="medium" />
      <span className="place-row__copy">
        <strong className="place-row__name">{place.name}</strong>
        <span className="place-row__meta">
          {[place.category, formatDistance(place.distanceMeters)].filter(Boolean).join(" · ")}
        </span>
        <span className="place-row__badges">
          {average !== null && (
            <span className="place-row__rating">
              <AccessibilityRating value={average} size="small" />
              <strong aria-hidden="true">{ratingFormatter.format(average)}</strong>
              <span className="sr-only">
                , {place.reviewSummary.reviewCount === 1 ? "1 opinión" : `${place.reviewSummary.reviewCount} opiniones`}
              </span>
            </span>
          )}
          {place.wheelchair === "yes" && <Badge tone="brand" icon={<MdAccessible />}>Accesible</Badge>}
          {place.wheelchair === "limited" && <Badge tone="warning" icon={<MdAccessible />}>Acceso limitado</Badge>}
          {place.wheelchair === "no" && <Badge tone="danger" icon={<MdAccessible />}>No accesible</Badge>}
          {place.openingStatus === "open" && <Badge tone="brand" icon={<FiClock />}>Abierto</Badge>}
          {place.openingStatus === "closed" && <Badge tone="neutral" icon={<FiClock />}>Cerrado</Badge>}
        </span>
      </span>
      <FiChevronRight className="place-row__chevron" aria-hidden="true" />
    </Link>
  );
}

interface FilterToggleProps {
  readonly icon: ReactNode;
  readonly label: string;
  readonly pressed: boolean;
  onToggle(): void;
}

function FilterToggle({ icon, label, pressed, onToggle }: FilterToggleProps): React.JSX.Element {
  return (
    <button
      type="button"
      className={`ui-choice places-list__toggle${pressed ? " ui-choice--selected" : ""}`}
      aria-pressed={pressed}
      onClick={onToggle}
    >
      <span aria-hidden="true">{pressed ? <FiCheck /> : icon}</span>
      {label}
    </button>
  );
}
