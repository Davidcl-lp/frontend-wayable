export const accessibilityRatingScale = [1, 2, 3, 4, 5] as const;
export type AccessibilityRatingValue = (typeof accessibilityRatingScale)[number];

export const accessibilityRatingMeanings: Readonly<Record<AccessibilityRatingValue, string>> = {
  1: "Nada accesible",
  2: "Poco accesible",
  3: "Accesible con dificultades",
  4: "Bastante accesible",
  5: "Totalmente accesible",
};
