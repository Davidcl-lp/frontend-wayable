export interface PublicEnvironment {
  readonly apiBaseUrl: string;
}

export const publicEnvironment: PublicEnvironment = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
};
