export interface BaseMapStyle {
  readonly styleUrl: string;
  readonly attribution: string;
}

export const baseMapStyle: BaseMapStyle = {
  styleUrl: "https://tiles.openfreemap.org/styles/liberty",
  attribution:
    '<a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> '
    + '&copy; <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a> '
    + 'Datos de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
};
