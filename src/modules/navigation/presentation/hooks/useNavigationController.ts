"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NavigationDependencies } from "../../composition/createNavigationDependencies";
import { AccessibilityProfileType } from "../../domain/models/AccessibilityProfile";
import { GeoCoordinate } from "../../domain/models/GeoCoordinate";
import { MapLocation } from "../../domain/models/MapLocation";
import { RoutePath } from "../../domain/models/RoutePath";
import { GuidanceEvent, GuidanceState, NavigationGuide } from "../../domain/services/NavigationGuide";

export type LocationField = "origin" | "destination";
export type NavigationStatusKind = "idle" | "loading" | "success" | "empty" | "error";
export type RoutePlanningOutcome = "planned" | "empty" | "invalid" | "failed" | "cancelled";
export type NavigationMode = "planning" | "active" | "arrived";
export type RouteRequirement = "origin" | "destination" | "accessibilityProfiles";

export type RouteValidationErrors = Readonly<Partial<Record<RouteRequirement, string>>>;

export interface NavigationStatus {
  readonly kind: NavigationStatusKind;
  readonly message: string;
}

export interface NavigationAnnouncement {
  readonly id: number;
  readonly event: GuidanceEvent;
}

const minimumRerouteIntervalMilliseconds = 20_000;

const announcementPriority: Readonly<Record<GuidanceEvent["kind"], number>> = {
  off_route: 7,
  reroute_failed: 6,
  rerouted: 6,
  now: 5,
  back_on_route: 4,
  start: 4,
  upcoming: 3,
  aligned: 2,
  progress: 1,
};

export interface NavigationController {
  readonly origin: MapLocation | null;
  readonly destination: MapLocation | null;
  readonly originQuery: string;
  readonly destinationQuery: string;
  readonly activeField: LocationField;
  readonly accessibilityProfiles: readonly AccessibilityProfileType[];
  readonly routePath: RoutePath | null;
  readonly navigationMode: NavigationMode;
  readonly currentNavigationCoordinate: GeoCoordinate | null;
  readonly navigationLocationMessage: string;
  readonly guidance: GuidanceState | null;
  readonly announcement: NavigationAnnouncement | null;
  readonly isRerouting: boolean;
  readonly status: NavigationStatus;
  readonly validationErrors: RouteValidationErrors;
  readonly isLocating: boolean;
  readonly canPlanRoute: boolean;
  setActiveField(field: LocationField): void;
  updateLocationQuery(field: LocationField, query: string): void;
  selectLocation(field: LocationField, location: MapLocation): void;
  selectMapCoordinate(coordinate: GeoCoordinate): void;
  useCurrentLocation(): Promise<void>;
  setAccessibilityProfiles(profiles: readonly AccessibilityProfileType[]): void;
  swapLocations(): void;
  planRoute(): Promise<RoutePlanningOutcome>;
  startNavigation(): void;
  enableCompass(): Promise<void>;
  readonly headingDegrees: number | null;
  stopNavigation(): void;
}

const requirementMessages: Readonly<Record<RouteRequirement, string>> = {
  origin: "Elige un punto de partida: busca una dirección, usa tu ubicación o pulsa en el mapa.",
  destination: "Elige un destino: busca un lugar o pulsa en el mapa.",
  accessibilityProfiles: "Elige al menos una necesidad para adaptar la ruta.",
};

const idleStatus: NavigationStatus = {
  kind: "idle",
  message: "Elige un origen y un destino para empezar.",
};

export function useNavigationController(
  dependencies: NavigationDependencies,
): NavigationController {
  const [origin, setOrigin] = useState<MapLocation | null>(null);
  const [destination, setDestination] = useState<MapLocation | null>(null);
  const [originQuery, setOriginQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");
  const [activeField, setActiveField] = useState<LocationField>("destination");
  const [accessibilityProfiles, setAccessibilityProfilesState] =
    useState<readonly AccessibilityProfileType[]>([]);
  const [routePath, setRoutePath] = useState<RoutePath | null>(null);
  const [navigationMode, setNavigationMode] =
    useState<NavigationMode>("planning");
  const [currentNavigationCoordinate, setCurrentNavigationCoordinate] =
    useState<GeoCoordinate | null>(null);
  const [navigationLocationMessage, setNavigationLocationMessage] = useState(
    "Buscando tu ubicación…",
  );
  const [status, setStatus] = useState<NavigationStatus>(idleStatus);
  const [validationErrors, setValidationErrors] = useState<RouteValidationErrors>({});
  const [isLocating, setIsLocating] = useState(false);
  const [guidance, setGuidance] = useState<GuidanceState | null>(null);
  const [announcement, setAnnouncement] = useState<NavigationAnnouncement | null>(null);
  const [isRerouting, setIsRerouting] = useState(false);
  const routeAbortController = useRef<AbortController | null>(null);
  const guideRef = useRef<NavigationGuide | null>(null);
  const routePathRef = useRef<RoutePath | null>(null);
  const destinationRef = useRef<MapLocation | null>(null);
  const profilesRef = useRef<readonly AccessibilityProfileType[]>([]);
  const compassHeadingRef = useRef<number | null>(null);
  const [compassHeading, setCompassHeading] = useState<number | null>(null);
  const lastRerouteAtRef = useRef(0);
  const isReroutingRef = useRef(false);
  const announcementIdRef = useRef(0);

  useEffect((): void => {
    routePathRef.current = routePath;
    destinationRef.current = destination;
    profilesRef.current = accessibilityProfiles;
  }, [accessibilityProfiles, destination, routePath]);

  const announce = useCallback((events: readonly GuidanceEvent[]): void => {
    const event = [...events].sort(
      (first: GuidanceEvent, second: GuidanceEvent): number =>
        announcementPriority[second.kind] - announcementPriority[first.kind],
    )[0];
    if (event === undefined) return;
    announcementIdRef.current += 1;
    setAnnouncement({ id: announcementIdRef.current, event });
  }, []);

  useEffect((): (() => void) => {
    return (): void => routeAbortController.current?.abort();
  }, []);

  useEffect((): (() => void) | undefined => {
    if (navigationMode !== "active") return undefined;
    const stop = dependencies.compass.watchHeading((heading: number): void => {
      compassHeadingRef.current = heading;
      setCompassHeading(heading);
    });
    return (): void => {
      stop();
      compassHeadingRef.current = null;
      setCompassHeading(null);
    };
  }, [dependencies.compass, navigationMode]);

  const reroute = useCallback(
    async (position: GeoCoordinate): Promise<void> => {
      const target = destinationRef.current;
      if (target === null || isReroutingRef.current) return;
      if (Date.now() - lastRerouteAtRef.current < minimumRerouteIntervalMilliseconds) return;
      isReroutingRef.current = true;
      lastRerouteAtRef.current = Date.now();
      setIsRerouting(true);
      try {
        const start = MapLocation.fromCurrentPosition(position);
        const newRoute = await dependencies.planRouteService.execute({
          origin: start,
          destination: target,
          accessibilityProfiles: profilesRef.current,
        });
        if (newRoute.isEmpty) {
          announce([{ kind: "reroute_failed" }]);
          return;
        }
        const guide = new NavigationGuide(newRoute, { announceStart: false });
        const first = guide.update(position, compassHeadingRef.current);
        guideRef.current = guide;
        routePathRef.current = newRoute;
        setOrigin(start);
        setOriginQuery(start.label);
        setRoutePath(newRoute);
        setGuidance(first.state);
        announce([
          { kind: "rerouted", remainingMeters: first.state.remainingMeters, clockHour: first.state.routeClockHour },
        ]);
      } catch {
        announce([{ kind: "reroute_failed" }]);
      } finally {
        isReroutingRef.current = false;
        setIsRerouting(false);
      }
    },
    [announce, dependencies.planRouteService],
  );

  useEffect((): (() => void) | undefined => {
    if (navigationMode !== "active") {
      return undefined;
    }

    return dependencies.watchCurrentLocationService.execute({
      onCoordinateChange(coordinate: GeoCoordinate): void {
        setCurrentNavigationCoordinate(coordinate);
        setNavigationLocationMessage("Ubicación en directo activa.");
        const route = routePathRef.current;
        const target = destinationRef.current;
        if (route !== null && target !== null && route.isArrivalAt(coordinate, target.coordinate)) {
          setNavigationMode("arrived");
          return;
        }
        const guide = guideRef.current;
        if (guide === null) return;
        const update = guide.update(coordinate, compassHeadingRef.current);
        setGuidance(update.state);
        announce(update.events);
        if (update.needsReroute) void reroute(coordinate);
      },
      onError(error: Error): void {
        setNavigationLocationMessage(getErrorMessage(error));
      },
    });
  }, [announce, dependencies.watchCurrentLocationService, navigationMode, reroute]);

  const clearValidationError = useCallback((requirement: RouteRequirement): void => {
    setValidationErrors((errors: RouteValidationErrors): RouteValidationErrors => {
      if (errors[requirement] === undefined) return errors;
      const remainingErrors: Partial<Record<RouteRequirement, string>> = { ...errors };
      delete remainingErrors[requirement];
      return remainingErrors;
    });
  }, []);

  const clearRoute = useCallback((): void => {
    routeAbortController.current?.abort();
    setNavigationMode("planning");
    setCurrentNavigationCoordinate(null);
    setRoutePath(null);
    setStatus(idleStatus);
  }, []);

  const updateLocationQuery = useCallback(
    (field: LocationField, query: string): void => {
      if (field === "origin") {
        setOriginQuery(query);
        setOrigin(null);
      } else {
        setDestinationQuery(query);
        setDestination(null);
      }

      clearRoute();
    },
    [clearRoute],
  );

  const selectLocation = useCallback(
    (field: LocationField, location: MapLocation): void => {
      if (field === "origin") {
        setOrigin(location);
        setOriginQuery(location.label);
        setActiveField("destination");
      } else {
        setDestination(location);
        setDestinationQuery(location.label);
      }

      clearValidationError(field);
      clearRoute();
    },
    [clearRoute, clearValidationError],
  );

  const selectMapCoordinate = useCallback(
    (coordinate: GeoCoordinate): void => {
      selectLocation(activeField, MapLocation.fromMapCoordinate(coordinate));
    },
    [activeField, selectLocation],
  );

  const useCurrentLocation = useCallback(async (): Promise<void> => {
    setIsLocating(true);
    setStatus({ kind: "loading", message: "Obteniendo tu ubicación…" });

    try {
      const currentLocation =
        await dependencies.getCurrentLocationService.execute();
      setOrigin(currentLocation);
      setOriginQuery(currentLocation.label);
      setActiveField("destination");
      setRoutePath(null);
      clearValidationError("origin");
      setStatus({
        kind: "success",
        message: "Ubicación actual establecida como origen.",
      });
    } catch (error: unknown) {
      setStatus({ kind: "error", message: getErrorMessage(error) });
    } finally {
      setIsLocating(false);
    }
  }, [clearValidationError, dependencies.getCurrentLocationService]);

  const setAccessibilityProfiles = useCallback(
    (profiles: readonly AccessibilityProfileType[]): void => {
      setAccessibilityProfilesState(profiles);
      if (profiles.length > 0) clearValidationError("accessibilityProfiles");
      clearRoute();
    },
    [clearRoute, clearValidationError],
  );

  const swapLocations = useCallback((): void => {
    setOrigin(destination);
    setDestination(origin);
    setOriginQuery(destination?.label ?? "");
    setDestinationQuery(origin?.label ?? "");
    clearRoute();
  }, [clearRoute, destination, origin]);

  const planRoute = useCallback(async (): Promise<RoutePlanningOutcome> => {
    const missingRequirements: RouteRequirement[] = [];
    if (origin === null) missingRequirements.push("origin");
    if (destination === null) missingRequirements.push("destination");
    if (accessibilityProfiles.length === 0) missingRequirements.push("accessibilityProfiles");

    if (origin === null || destination === null || missingRequirements.length > 0) {
      setValidationErrors(
        Object.fromEntries(
          missingRequirements.map((requirement: RouteRequirement): [RouteRequirement, string] => [
            requirement,
            requirementMessages[requirement],
          ]),
        ),
      );
      setStatus({ kind: "error", message: describeMissingRequirements(missingRequirements) });
      return "invalid";
    }

    setValidationErrors({});

    routeAbortController.current?.abort();
    const abortController = new AbortController();
    routeAbortController.current = abortController;
    setStatus({ kind: "loading", message: "Calculando la mejor ruta…" });

    try {
      const plannedRoute = await dependencies.planRouteService.execute({
        origin,
        destination,
        accessibilityProfiles,
        signal: abortController.signal,
      });

      if (plannedRoute.isEmpty) {
        setRoutePath(null);
        setStatus({
          kind: "empty",
          message: "No hemos encontrado una ruta compatible entre estos dos puntos.",
        });
        return "empty";
      }

      setRoutePath(plannedRoute);
      setStatus({
        kind: "success",
        message: "Ruta recomendada preparada.",
      });
      return "planned";
    } catch (error: unknown) {
      if (abortController.signal.aborted) {
        return "cancelled";
      }

      setRoutePath(null);
      setStatus({ kind: "error", message: getErrorMessage(error) });
      return "failed";
    }
  }, [accessibilityProfiles, dependencies.planRouteService, destination, origin]);

  const startNavigation = useCallback((): void => {
    if (routePath === null || routePath.isEmpty || origin === null) {
      setStatus({
        kind: "error",
        message: "Calcula una ruta antes de iniciar la navegación.",
      });
      return;
    }

    setCurrentNavigationCoordinate(origin.coordinate);
    setNavigationLocationMessage("Buscando tu ubicación…");
    guideRef.current = new NavigationGuide(routePath);
    lastRerouteAtRef.current = 0;
    setGuidance(null);
    setAnnouncement(null);
    setNavigationMode("active");
  }, [origin, routePath]);

  const enableCompass = useCallback(async (): Promise<void> => {
    await dependencies.compass.requestPermission();
  }, [dependencies.compass]);

  const stopNavigation = useCallback((): void => {
    setNavigationMode("planning");
    setCurrentNavigationCoordinate(null);
    setNavigationLocationMessage("Buscando tu ubicación…");
    guideRef.current = null;
    setGuidance(null);
    setAnnouncement(null);
  }, []);

  return {
    origin,
    destination,
    originQuery,
    destinationQuery,
    activeField,
    accessibilityProfiles,
    routePath,
    navigationMode,
    currentNavigationCoordinate,
    navigationLocationMessage,
    guidance,
    announcement,
    isRerouting,
    status,
    validationErrors,
    isLocating,
    canPlanRoute: origin !== null && destination !== null && accessibilityProfiles.length > 0,
    setActiveField,
    updateLocationQuery,
    selectLocation,
    selectMapCoordinate,
    useCurrentLocation,
    setAccessibilityProfiles,
    swapLocations,
    planRoute,
    startNavigation,
    enableCompass,
    headingDegrees: compassHeading ?? guidance?.headingDegrees ?? null,
    stopNavigation,
  };
}

function describeMissingRequirements(requirements: readonly RouteRequirement[]): string {
  const names: Readonly<Record<RouteRequirement, string>> = {
    origin: "el origen",
    destination: "el destino",
    accessibilityProfiles: "tus necesidades",
  };
  const missing = requirements.map((requirement: RouteRequirement): string => names[requirement]);
  const list =
    missing.length > 1 ? `${missing.slice(0, -1).join(", ")} y ${missing[missing.length - 1]}` : missing[0];
  return `Para calcular la ruta ${missing.length > 1 ? "faltan" : "falta"} ${list}.`;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Ha ocurrido un error inesperado.";
}
