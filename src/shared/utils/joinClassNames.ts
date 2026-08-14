export type ClassNameValue = string | false | null | undefined;

export function joinClassNames(...values: ClassNameValue[]): string {
  return values.filter(Boolean).join(" ");
}
