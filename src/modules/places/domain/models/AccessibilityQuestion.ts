import { AccessibilityProfileType } from "@/modules/navigation/domain/models/AccessibilityProfile";

export const accessibilityQuestionIds = [
  "step_free_entrance",
  "wide_doors",
  "lift_or_single_floor",
  "accessible_toilet",
  "reserved_parking",
  "seating",
  "tactile_guidance",
  "braille_signage",
  "good_lighting_contrast",
  "guide_dogs_welcome",
  "visual_alerts",
  "hearing_loop",
  "sign_language",
  "written_communication",
  "clear_pictogram_signage",
  "easy_read_information",
  "quiet_environment",
  "helpful_staff",
] as const;

export type AccessibilityQuestionId = (typeof accessibilityQuestionIds)[number];

export interface AccessibilityQuestion {
  readonly id: AccessibilityQuestionId;
  readonly text: string;
  readonly hint?: string;
}

export type AccessibilityQuestionGroupId = "mobility" | "vision" | "hearing" | "understanding" | "general";

export interface AccessibilityQuestionGroup {
  readonly id: AccessibilityQuestionGroupId;
  readonly title: string;
  readonly profiles: readonly AccessibilityProfileType[];
  readonly questions: readonly AccessibilityQuestion[];
}

export const accessibilityQuestionGroups: readonly AccessibilityQuestionGroup[] = [
  {
    id: "mobility",
    title: "Movilidad",
    profiles: ["wheelchair", "reduced_mobility"],
    questions: [
      { id: "step_free_entrance", text: "¿Se entra sin escalones o hay rampa?" },
      { id: "wide_doors", text: "¿Las puertas y pasillos son anchos?", hint: "Unos 80 cm, lo que necesita una silla de ruedas." },
      { id: "lift_or_single_floor", text: "¿Hay ascensor o todo está en una planta?" },
      { id: "accessible_toilet", text: "¿Hay un baño adaptado?" },
      { id: "reserved_parking", text: "¿Hay plazas de aparcamiento reservadas cerca?" },
      { id: "seating", text: "¿Hay sitios para sentarse y descansar?" },
    ],
  },
  {
    id: "vision",
    title: "Visión",
    profiles: ["visual_impairment"],
    questions: [
      { id: "tactile_guidance", text: "¿Hay pavimento táctil o guías en el suelo?" },
      { id: "braille_signage", text: "¿Hay carteles en braille o en relieve?" },
      { id: "good_lighting_contrast", text: "¿Hay buena iluminación y contraste de colores?" },
      { id: "guide_dogs_welcome", text: "¿Dejan entrar con perro guía sin problemas?" },
    ],
  },
  {
    id: "hearing",
    title: "Audición",
    profiles: ["hearing_impairment"],
    questions: [
      {
        id: "visual_alerts",
        text: "¿Hay avisos visuales?",
        hint: "Pantallas con turnos o llamadas, o alarmas con luz además de sonido.",
      },
      {
        id: "hearing_loop",
        text: "¿Hay bucle magnético?",
        hint: "Envía el sonido directamente a audífonos e implantes. Suele indicarse con el símbolo de una oreja.",
      },
      { id: "sign_language", text: "¿Atienden en lengua de signos?" },
      { id: "written_communication", text: "¿Se puede pedir o preguntar por escrito?", hint: "Con una pantalla, una tableta o en papel." },
    ],
  },
  {
    id: "understanding",
    title: "Comprensión y entorno",
    profiles: ["cognitive_disability"],
    questions: [
      { id: "clear_pictogram_signage", text: "¿La señalización es clara, con pictogramas?" },
      { id: "easy_read_information", text: "¿Hay información en lectura fácil?" },
      { id: "quiet_environment", text: "¿Es un sitio tranquilo, sin mucho ruido ni luces fuertes?" },
    ],
  },
  {
    id: "general",
    title: "Atención",
    profiles: [],
    questions: [
      { id: "helpful_staff", text: "¿El personal ayuda si lo necesitas?" },
    ],
  },
];

export interface AccessibilityQuestionTally {
  readonly questionId: AccessibilityQuestionId;
  readonly yes: number;
  readonly no: number;
}

export interface PlaceAnswersSummary {
  readonly respondentCount: number;
  readonly questions: readonly AccessibilityQuestionTally[];
}

export type OwnPlaceAnswers = Partial<Record<AccessibilityQuestionId, boolean>>;

export function isAccessibilityQuestionId(value: string): value is AccessibilityQuestionId {
  return (accessibilityQuestionIds as readonly string[]).includes(value);
}

export function orderQuestionGroups(
  profiles: readonly AccessibilityProfileType[],
): readonly AccessibilityQuestionGroup[] {
  const matches = (group: AccessibilityQuestionGroup): boolean =>
    group.profiles.some((profile: AccessibilityProfileType): boolean => profiles.includes(profile));
  return [
    ...accessibilityQuestionGroups.filter(matches),
    ...accessibilityQuestionGroups.filter((group: AccessibilityQuestionGroup): boolean => !matches(group)),
  ];
}
