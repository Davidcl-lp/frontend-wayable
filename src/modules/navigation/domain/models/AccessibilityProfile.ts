export const accessibilityProfileTypes = [
  "wheelchair",
  "reduced_mobility",
  "visual_impairment",
  "hearing_impairment",
  "cognitive_disability",
] as const;

export type AccessibilityProfileType =
  (typeof accessibilityProfileTypes)[number];

export interface AccessibilityProfileOption {
  readonly value: AccessibilityProfileType;
  readonly label: string;
  readonly description: string;
}

export const accessibilityProfileOptions: readonly AccessibilityProfileOption[] = [
  {
    value: "wheelchair",
    label: "Silla de ruedas",
    description: "Prioriza superficies transitables y evita barreras conocidas.",
  },
  {
    value: "reduced_mobility",
    label: "Movilidad reducida",
    description: "Busca recorridos cómodos con menor exigencia física.",
  },
  {
    value: "visual_impairment",
    label: "Discapacidad visual",
    description: "Prioriza cruces regulados, pavimento táctil e iluminación conocida.",
  },
  {
    value: "hearing_impairment",
    label: "Discapacidad auditiva",
    description: "Prioriza cruces con señales visuales, marcas e isletas.",
  },
  {
    value: "cognitive_disability",
    label: "Discapacidad cognitiva",
    description: "Busca recorridos sencillos, reconocibles y con menos giros.",
  },
];

export function getAccessibilityProfileOption(
  value: AccessibilityProfileType,
): AccessibilityProfileOption {
  const option = accessibilityProfileOptions.find(
    (candidate: AccessibilityProfileOption): boolean => candidate.value === value,
  );

  if (option === undefined) {
    throw new RangeError(`Unknown accessibility profile: ${value}`);
  }

  return option;
}

export function normalizeAccessibilityProfiles(
  profiles: readonly unknown[],
): AccessibilityProfileType[] {
  return accessibilityProfileTypes.filter(
    (profile: AccessibilityProfileType): boolean => profiles.includes(profile),
  );
}

export function describeAccessibilityProfiles(
  profiles: readonly AccessibilityProfileType[],
): string {
  return profiles
    .map((profile: AccessibilityProfileType): string => getAccessibilityProfileOption(profile).label)
    .join(" + ");
}
