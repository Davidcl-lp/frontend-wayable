"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useAuthentication } from "@/modules/authentication/presentation/hooks/useAuthentication";
import { createCommunityDependencies } from "@/modules/community/composition/createCommunityDependencies";
import { GeographicBounds, ObstacleVoteValue } from "@/modules/community/domain/models/CommunityModels";
import { getObstacleTypeLabel, obstacleStatusPresentation } from "@/modules/community/presentation/obstaclePresentation";
import { useCommunity } from "@/modules/community/presentation/hooks/useCommunity";
import {
  AccessibilityProfileType,
  accessibilityProfileTypes,
  describeAccessibilityProfiles,
} from "@/modules/navigation/domain/models/AccessibilityProfile";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import { AccessibilityWarningCode } from "@/modules/navigation/domain/models/RoutePath";
import { useNavigationSession } from "@/modules/navigation/presentation/hooks/useNavigationSession";
import { routeWarningLabels } from "@/modules/navigation/presentation/routeWarningLabels";
import { buildRouteDirections } from "@/modules/navigation/presentation/utils/buildRouteDirections";
import { formatDistance, formatDuration } from "@/modules/navigation/presentation/utils/formatRouteMetrics";
import { describeNextStep, describeRelativeDirection } from "@/modules/navigation/presentation/utils/navigationGuidanceText";
import { GuidanceState } from "@/modules/navigation/domain/services/NavigationGuide";
import { createPlaceDependencies } from "@/modules/places/composition/createPlaceDependencies";
import { isPlaceCategoryGroup, NearbyPlace } from "@/modules/places/domain/models/NearbyPlace";
import { AccessibilityAnswer } from "@/modules/places/domain/models/PlaceDetails";
import { isAssistantInputMode } from "@/modules/assistant/domain/models/AssistantInputMode";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { isContrastMode, isTextSize } from "@/modules/preferences/domain/models/UserPreferences";
import { AssistantToolExecutor } from "../../application/repositories/AssistantRepository";
import { createSearchWebService } from "../../composition/createAssistantDependencies";
import { AssistantAppContext, ToolExecutionResult } from "../../domain/models/AssistantConversation";

const screenPaths: Readonly<Record<string, string>> = {
  explore: "/explorar",
  plan_route: "/planificar",
  route_overview: "/recorrido",
  route_directions: "/recorrido/indicaciones",
  route_map: "/navegacion",
  places: "/sitios",
  community: "/comunidad",
  profile: "/perfil",
  accessibility_needs: "/necesidades",
  sign_in: "/login",
  sign_up: "/signup",
  privacy: "/privacidad",
};

const fallbackCenter = new GeoCoordinate(28.1235, -15.4363);
const obstacleSearchDegrees = 0.006;

const accessibilityAnswerText: Readonly<Record<AccessibilityAnswer, string>> = {
  yes: "accesible",
  limited: "accesible con limitaciones",
  no: "no accesible",
  unknown: "sin datos",
};

type ToolArguments = Record<string, unknown>;
type ToolHandler = (args: ToolArguments) => Promise<ToolExecutionResult>;

export function useAssistantToolExecutor(): AssistantToolExecutor {
  const router = useRouter();
  const pathname = usePathname();
  const authentication = useAuthentication();
  const preferences = usePreferences();
  const navigation = useNavigationSession();
  const community = useCommunity();
  const placeDependencies = useMemo(() => createPlaceDependencies(), []);
  const communityDependencies = useMemo(() => createCommunityDependencies(), []);
  const searchWebService = useMemo(() => createSearchWebService(), []);

  const latest = useRef({ router, pathname, authentication, preferences, navigation, community });
  useLayoutEffect((): void => {
    latest.current = { router, pathname, authentication, preferences, navigation, community };
  });
  const knownPlaces = useRef(new Map<string, MapLocation>());

  return useMemo<AssistantToolExecutor>((): AssistantToolExecutor => {
    const rememberPlace = (location: MapLocation): string => {
      const id = location.placeId ?? location.id;
      knownPlaces.current.set(id, location);
      return id;
    };

    const currentCoordinate = async (): Promise<GeoCoordinate | null> => {
      const navigating = latest.current.navigation.controller.currentNavigationCoordinate;
      if (navigating !== null) return navigating;
      try {
        const location = await latest.current.navigation.dependencies.getCurrentLocationService.execute();
        return location.coordinate;
      } catch {
        return null;
      }
    };

    const getContext = (): AssistantAppContext => {
      const { navigation: session, authentication: auth } = latest.current;
      const { controller } = session;
      return {
        screen: describeScreen(latest.current.pathname),
        isSignedIn: auth.status === "authenticated",
        accessibilityProfiles: controller.accessibilityProfiles,
        origin: controller.origin?.label ?? null,
        destination: controller.destination?.label ?? null,
        hasRoute: controller.routePath !== null,
        navigationMode: controller.navigationMode,
      };
    };

    const handlers: Readonly<Record<string, ToolHandler>> = {
      async get_app_state(): Promise<ToolExecutionResult> {
        const { controller } = latest.current.navigation;
        const route = controller.routePath;
        const remaining =
          controller.guidance?.remainingMeters ??
          (route !== null && controller.currentNavigationCoordinate !== null
            ? route.distanceRemainingFrom(controller.currentNavigationCoordinate)
            : null);
        return json({
          ...getContext(),
          needs: describeAccessibilityProfiles(controller.accessibilityProfiles) || "sin elegir",
          route:
            route === null
              ? null
              : {
                  distance: formatDistance(route.distanceMeters),
                  duration: formatDuration(route.estimatedDurationSeconds),
                  ...describeWarnings(route.accessibility.warningCodes),
                },
          remainingDistance: remaining === null ? null : formatDistance(remaining),
          guidance: describeGuidanceForModel(controller.guidance, controller.isRerouting),
          textSize: latest.current.preferences.preferences.textSize,
          contrast: latest.current.preferences.preferences.contrast,
        });
      },

      async open_screen(args): Promise<ToolExecutionResult> {
        const path = typeof args.screen === "string" ? screenPaths[args.screen] : undefined;
        if (path === undefined) return failure("Pantalla desconocida.");
        latest.current.router.push(path);
        return json({ opened: args.screen });
      },

      async search_places(args): Promise<ToolExecutionResult> {
        const query = typeof args.query === "string" ? args.query : "";
        if (query.trim().length < 3) return failure("La búsqueda necesita al menos tres letras.");
        const near = (await currentCoordinate()) ?? undefined;
        const results = await latest.current.navigation.dependencies.searchPlacesService.execute(query, undefined, near);
        const ranked =
          near === undefined
            ? results
            : [...results].sort((a, b) => a.coordinate.distanceTo(near) - b.coordinate.distanceTo(near));
        return json({
          searchedNear: near === undefined ? "sin ubicación, en toda la isla" : "tu ubicación actual",
          results: ranked.slice(0, 3).map((location) => ({
            id: rememberPlace(location),
            name: location.label,
            address: location.address,
            ...(near === undefined ? {} : { distance: formatDistance(location.coordinate.distanceTo(near)) }),
          })),
        });
      },

      async set_route_point(args): Promise<ToolExecutionResult> {
        const { controller, dependencies } = latest.current.navigation;
        const point = args.point === "origin" ? "origin" : args.point === "destination" ? "destination" : null;
        if (point === null) return failure("El punto debe ser origen o destino.");

        if (args.use_current_location === true) {
          if (point === "origin") {
            await controller.useCurrentLocation();
          } else {
            const location = await dependencies.getCurrentLocationService.execute();
            controller.selectLocation("destination", location);
          }
          await afterStateChange();
          const updated = latest.current.navigation.controller;
          const chosen = point === "origin" ? updated.origin : updated.destination;
          return chosen === null
            ? failure("No he podido obtener tu ubicación. Revisa el permiso de ubicación del navegador.")
            : json({ [point]: chosen.label });
        }

        const placeId = typeof args.place_id === "string" ? args.place_id : "";
        const location = knownPlaces.current.get(placeId);
        if (location === undefined) return failure("No conozco ese lugar. Búscalo primero con search_places.");
        controller.selectLocation(point, location);
        await afterStateChange();
        return json({ [point]: location.label });
      },

      async set_accessibility_needs(args): Promise<ToolExecutionResult> {
        const profiles = Array.isArray(args.profiles)
          ? args.profiles.filter((profile): profile is AccessibilityProfileType =>
              accessibilityProfileTypes.includes(profile as AccessibilityProfileType),
            )
          : [];
        if (profiles.length === 0) return failure("Elige al menos una necesidad válida.");
        const session = latest.current.navigation;
        await session.saveAccessibilityProfiles(profiles, { storeInAccount: session.accountStoresProfiles });
        latest.current.navigation.controller.setAccessibilityProfiles(profiles);
        await afterStateChange();
        return json({ needs: describeAccessibilityProfiles(profiles) });
      },

      async plan_route(args): Promise<ToolExecutionResult> {
        if (Array.isArray(args.profiles) && args.profiles.length > 0) {
          const saved = await handlers.set_accessibility_needs!({ profiles: args.profiles });
          if (saved.content.startsWith('{"error"')) return saved;
        }
        if (latest.current.navigation.controller.origin === null) {
          await latest.current.navigation.controller.useCurrentLocation();
          await afterStateChange();
        }
        const outcome = await latest.current.navigation.controller.planRoute();
        await afterStateChange();
        const { controller } = latest.current.navigation;
        if (outcome === "invalid") {
          return json({ planned: false, missing: Object.keys(controller.validationErrors), message: controller.status.message });
        }
        if (outcome === "empty") {
          return json({ planned: false, message: "No hay una ruta compatible con estas necesidades entre esos dos puntos." });
        }
        if (outcome !== "planned" || controller.routePath === null) {
          return json({ planned: false, message: controller.status.message });
        }
        latest.current.router.push("/recorrido");
        const route = controller.routePath;
        return json({
          planned: true,
          from: controller.origin?.label,
          to: controller.destination?.label,
          distance: formatDistance(route.distanceMeters),
          duration: formatDuration(route.estimatedDurationSeconds),
          dataCoverage: `${Math.round(route.accessibility.dataCoverage * 100)} %`,
          ...describeWarnings(route.accessibility.warningCodes),
        });
      },

      async get_route_directions(): Promise<ToolExecutionResult> {
        const { origin, destination, routePath } = latest.current.navigation.controller;
        if (origin === null || destination === null || routePath === null) {
          return failure("Todavía no hay una ruta calculada.");
        }
        return json({
          steps: buildRouteDirections(origin, destination, routePath).map(
            (step) => `${step.title}. ${step.description}`,
          ),
        });
      },

      async start_navigation(): Promise<ToolExecutionResult> {
        const { controller } = latest.current.navigation;
        if (controller.routePath === null) return failure("Primero hay que calcular una ruta.");
        controller.startNavigation();
        latest.current.router.push("/navegacion");
        return {
          content: JSON.stringify({ started: true }),
          pausesListening: true,
        };
      },

      async stop_navigation(): Promise<ToolExecutionResult> {
        latest.current.navigation.controller.stopNavigation();
        return json({ stopped: true });
      },

      async find_nearby_places(args): Promise<ToolExecutionResult> {
        const located = await currentCoordinate();
        const origin = latest.current.navigation.controller.origin?.coordinate ?? null;
        const center = located ?? origin ?? fallbackCenter;
        const group = typeof args.category === "string" && isPlaceCategoryGroup(args.category) ? args.category : null;
        const nameFilter = typeof args.name === "string" ? normalizeForSearch(args.name) : "";
        const places = await placeDependencies.listNearbyPlacesService.execute({ center, group: nameFilter === "" ? group : null });
        const matching = places.filter(
          (place: NearbyPlace): boolean =>
            (nameFilter === "" || normalizeForSearch(place.name).includes(nameFilter)) &&
            (args.open_now_only !== true || place.openingStatus === "open"),
        );
        const accessible = matching.filter(
          (place: NearbyPlace): boolean => place.wheelchair === "yes" || place.wheelchair === "limited",
        );
        const filteredOutByAccessibility = args.wheelchair_accessible_only === true && accessible.length === 0;
        const filtered = args.wheelchair_accessible_only === true && accessible.length > 0 ? accessible : matching;
        const nearest = filtered.slice(0, 3);
        const streets = await Promise.all(
          nearest.map((place: NearbyPlace): Promise<string | null> =>
            place.address !== null && place.address !== ""
              ? Promise.resolve(place.address)
              : latest.current.navigation.dependencies.reverseGeocodeService
                  .execute(place.coordinate)
                  .then((location) => (location === null ? null : streetOf(location.address)))
                  .catch((): null => null),
          ),
        );
        return json({
          searchedNear: located !== null ? "tu ubicación actual" : origin !== null ? "el origen de la ruta" : "el centro de Las Palmas, sin tu ubicación",
          ...(filteredOutByAccessibility && filtered.length > 0
            ? { note: "Ninguno tiene la accesibilidad confirmada; estos son los más cercanos." }
            : {}),
          ...(filtered.length === 0 && nameFilter !== "" ? { hint: "No está en la lista cercana: prueba search_places con el nombre." } : {}),
          places: nearest.map((place: NearbyPlace, index: number) => ({
            id: rememberPlace(
              new MapLocation({
                id: place.placeId,
                placeId: place.placeId,
                label: place.name,
                address: place.address ?? "",
                coordinate: place.coordinate,
                source: "search",
              }),
            ),
            name: place.name,
            street: streets[index] ?? "sin dirección",
            distance: formatDistance(place.distanceMeters),
            direction: describeCompassDirection(center, place.coordinate),
            wheelchair: accessibilityAnswerText[place.wheelchair],
            open: place.openingStatus === null ? "sin horario" : place.openingStatus,
            rating: place.reviewSummary.averageRating,
          })),
        });
      },

      async where_am_i(): Promise<ToolExecutionResult> {
        const here = await currentCoordinate();
        if (here === null) return failure("No tengo tu ubicación. Revisa el permiso de ubicación del navegador.");
        const location = await latest.current.navigation.dependencies.reverseGeocodeService
          .execute(here)
          .catch((): null => null);
        if (location === null) return failure("No sé el nombre de la calle donde estás.");
        return json({
          address: location.address,
          ...(location.label !== location.address.split(",")[0] ? { nearestPlace: location.label } : {}),
        });
      },

      async search_web(args): Promise<ToolExecutionResult> {
        const query = typeof args.query === "string" ? args.query.trim() : "";
        if (query.length < 3) return failure("Dime qué quieres que busque.");
        try {
          return json({ answer: await searchWebService.execute(query) });
        } catch (error: unknown) {
          return failure(error instanceof Error ? error.message : "No he podido buscarlo en internet.");
        }
      },

      async get_place_details(args): Promise<ToolExecutionResult> {
        const placeId = typeof args.place_id === "string" ? args.place_id : "";
        const known = knownPlaces.current.get(placeId);
        const osmId = known?.placeId ?? placeId;
        if (!/^(node|way|relation)-\d+$/.test(osmId)) {
          return failure("De ese lugar no tengo ficha con detalles.");
        }
        const details = await placeDependencies.getPlaceDetailsService.execute(osmId);
        return json({
          name: details.name,
          category: details.category,
          address: details.address,
          entrance: accessibilityAnswerText[details.accessibility.entrance],
          toilets: accessibilityAnswerText[details.accessibility.toilets],
          accessibilityNotes: details.accessibility.description,
          openNow: details.openingHours?.status ?? "unknown",
          nextChange: details.openingHours?.nextChange?.at,
          phone: details.phone,
        });
      },

      async list_nearby_obstacles(): Promise<ToolExecutionResult> {
        const center = (await currentCoordinate()) ?? latest.current.navigation.controller.origin?.coordinate ?? fallbackCenter;
        const bounds: GeographicBounds = {
          south: center.latitude - obstacleSearchDegrees,
          north: center.latitude + obstacleSearchDegrees,
          west: center.longitude - obstacleSearchDegrees,
          east: center.longitude + obstacleSearchDegrees,
        };
        const obstacles = await communityDependencies.communityService.list(bounds);
        const active = obstacles
          .filter((obstacle) => obstacle.status === "pending" || obstacle.status === "verified" || obstacle.status === "disputed")
          .map((obstacle) => ({ obstacle, distance: center.distanceTo(obstacle.snappedCoordinate) }))
          .sort((first, second) => first.distance - second.distance)
          .slice(0, 5);
        return json({
          obstacles: active.map(({ obstacle, distance }) => ({
            id: obstacle.id,
            type: getObstacleTypeLabel(obstacle.type),
            status: obstacleStatusPresentation[obstacle.status].label,
            distance: formatDistance(distance),
            blocksPassage: obstacle.blocksPassage,
            description: obstacle.description.slice(0, 200),
          })),
        });
      },

      async vote_obstacle(args): Promise<ToolExecutionResult> {
        if (latest.current.authentication.status !== "authenticated") {
          return failure("Para votar hay que iniciar sesión. Puedo abrir la pantalla de inicio de sesión.");
        }
        const votes: readonly ObstacleVoteValue[] = ["confirm_present", "confirm_resolved", "reject_inaccurate"];
        const vote = votes.find((value) => value === args.vote);
        if (typeof args.obstacle_id !== "string" || vote === undefined) return failure("Voto no válido.");
        await latest.current.community.vote(args.obstacle_id, vote);
        return json({ voted: true });
      },

      async set_display_preferences(args): Promise<ToolExecutionResult> {
        const { setTextSize, setContrast } = latest.current.preferences;
        if (isTextSize(args.text_size)) setTextSize(args.text_size);
        if (isContrastMode(args.contrast)) setContrast(args.contrast);
        return json({ textSize: args.text_size ?? "sin cambios", contrast: args.contrast ?? "sin cambios" });
      },

      async set_input_mode(args): Promise<ToolExecutionResult> {
        if (!isAssistantInputMode(args.mode)) return failure("Modo no válido.");
        latest.current.preferences.setAssistantInputMode(args.mode);
        return json({ mode: args.mode, appliesAfterReply: true });
      },

      async end_conversation(): Promise<ToolExecutionResult> {
        return { content: JSON.stringify({ ended: true }), endsConversation: true };
      },
    };

    return {
      getContext,
      async execute(name: string, argumentsJson: string): Promise<ToolExecutionResult> {
        const handler = handlers[name];
        if (handler === undefined) return failure(`La herramienta ${name} no existe.`);
        try {
          return await handler(parseArguments(argumentsJson));
        } catch (error: unknown) {
          return failure(error instanceof Error ? error.message : "Ha fallado la acción.");
        }
      },
    };
  }, [communityDependencies, placeDependencies, searchWebService]);
}

function describeGuidanceForModel(guidance: GuidanceState | null, isRerouting: boolean): Record<string, unknown> | null {
  if (guidance === null) return null;
  return {
    onRoute: !guidance.isOffRoute,
    rerouting: isRerouting,
    distanceFromRoute: formatDistance(guidance.distanceFromRouteMeters),
    nextInstruction: describeNextStep(guidance.nextManeuver, guidance.distanceToNextManeuverMeters),
    routeDirection: guidance.routeClockHour === null ? null : describeRelativeDirection(guidance.routeClockHour),
    compassOrWalkingDirectionKnown: guidance.headingDegrees !== null,
  };
}

function describeWarnings(codes: readonly AccessibilityWarningCode[]): {
  readonly importantWarnings: readonly string[];
  readonly segmentsWithMissingData: number;
} {
  return {
    importantWarnings: codes.filter((code) => !code.startsWith("unknown_")).map((code) => routeWarningLabels[code]),
    segmentsWithMissingData: codes.filter((code) => code.startsWith("unknown_")).length,
  };
}

function describeScreen(pathname: string): string {
  const entry = Object.entries(screenPaths).find(([, path]) => path === pathname);
  return entry?.[0] ?? (pathname.startsWith("/lugar/") ? "place_details" : pathname);
}

function parseArguments(argumentsJson: string): ToolArguments {
  try {
    const value: unknown = JSON.parse(argumentsJson || "{}");
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as ToolArguments) : {};
  } catch {
    return {};
  }
}

function afterStateChange(): Promise<void> {
  return new Promise<void>((resolve): void => {
    setTimeout(resolve, 60);
  });
}

function json(value: unknown): ToolExecutionResult {
  return { content: JSON.stringify(value) };
}

function failure(message: string): ToolExecutionResult {
  return { content: JSON.stringify({ error: message }) };
}

function normalizeForSearch(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function streetOf(address: string): string {
  const [street, second] = address.split(",").map((part: string): string => part.trim());
  if (street === undefined || street === "") return address;
  return second !== undefined && /^\d/.test(second) ? `${street}, ${second}` : street;
}

const compassNames = ["norte", "noreste", "este", "sureste", "sur", "suroeste", "oeste", "noroeste"] as const;

function describeCompassDirection(from: GeoCoordinate, to: GeoCoordinate): string {
  const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;
  const latitudeFrom = toRadians(from.latitude);
  const latitudeTo = toRadians(to.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const y = Math.sin(longitudeDelta) * Math.cos(latitudeTo);
  const x = Math.cos(latitudeFrom) * Math.sin(latitudeTo) - Math.sin(latitudeFrom) * Math.cos(latitudeTo) * Math.cos(longitudeDelta);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return `hacia el ${compassNames[Math.round(((bearing + 360) % 360) / 45) % 8]}`;
}
