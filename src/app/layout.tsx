import type { Metadata, Viewport } from "next";
import { AppProviders } from "./AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Wayable | Rutas accesibles",
    template: "%s | Wayable",
  },
  description:
    "Planifica rutas urbanas adaptadas a tus necesidades de accesibilidad.",
  applicationName: "Wayable",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f4f8f6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="es">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
