import "server-only";

export interface ServerEnvironment {
  readonly photonApiUrl: string;
}

export const serverEnvironment: ServerEnvironment = {
  photonApiUrl: process.env.PHOTON_API_URL ?? "https://photon.komoot.io/api/",
};
