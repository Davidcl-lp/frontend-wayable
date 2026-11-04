export interface PublicEnvironment {
  readonly apiBaseUrl: string;
  readonly siteUrl: string;
}

export const publicEnvironment: PublicEnvironment = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://gowayable.app",
};
