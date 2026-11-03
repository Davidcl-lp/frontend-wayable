export interface PublicRoute {
  readonly path: string;
  readonly priority: number;
}

export const indexableRoutes: readonly PublicRoute[] = [
  { path: "/", priority: 1 },
  { path: "/explorar", priority: 0.9 },
  { path: "/bienvenida", priority: 0.9 },
  { path: "/planificar", priority: 0.8 },
  { path: "/sitios", priority: 0.8 },
  { path: "/comunidad", priority: 0.8 },
  { path: "/necesidades", priority: 0.6 },
  { path: "/signup", priority: 0.5 },
  { path: "/login", priority: 0.4 },
  { path: "/privacidad", priority: 0.3 },
  { path: "/cookies", priority: 0.3 },
  { path: "/aviso-legal", priority: 0.3 },
];

export const privateRoutePrefixes: readonly string[] = [
  "/api/",
  "/account",
  "/perfil",
  "/recorrido",
  "/navegacion",
  "/offline",
  "/recuperar",
  "/comunidad/reportar",
  "/comunidad/publicado",
];
