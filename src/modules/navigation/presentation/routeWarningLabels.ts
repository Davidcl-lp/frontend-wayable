import { AccessibilityWarningCode } from "../domain/models/RoutePath";

export const routeWarningLabels: Readonly<Record<AccessibilityWarningCode, string>> = {
  unknown_surface: "Hay tramos sin información de superficie.",
  unknown_smoothness: "Hay tramos sin información sobre el estado del firme.",
  unknown_incline: "Hay tramos sin pendiente registrada.",
  unknown_width: "Hay tramos sin anchura registrada.",
  unknown_crossing_kerb: "Algún cruce no indica la altura del bordillo.",
  rough_surface: "La ruta puede incluir superficies irregulares.",
  steep_incline: "La ruta puede incluir pendientes exigentes.",
  narrow_path: "La ruta puede incluir pasos estrechos.",
  stairs: "La ruta puede incluir escaleras.",
  unregulated_crossing: "La ruta puede incluir cruces no regulados.",
  unmarked_crossing: "La ruta puede incluir cruces sin marcas conocidas.",
  missing_tactile_paving: "Algún cruce no tiene pavimento táctil registrado.",
  missing_accessible_signal: "Algún cruce no tiene señal accesible registrada.",
  unlit_segment: "La ruta puede incluir tramos sin iluminación.",
  uncertain_barrier: "Puede haber una barrera con paso limitado.",
  complex_turn: "La ruta incluye algún giro complejo.",
  complex_environment: "La ruta puede atravesar un entorno complejo.",
  community_obstacle_reported: "Un obstáculo comunitario ha influido en esta ruta.",
};
