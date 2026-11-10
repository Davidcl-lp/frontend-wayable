import type { Metadata, Viewport } from "next";
import { ServiceWorkerRegistration } from "@/modules/pwa/presentation/components/ServiceWorkerRegistration";
import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { AppProviders } from "./AppProviders";
import "./globals.css";


export const metadata: Metadata = {
  metadataBase: new URL(publicEnvironment.siteUrl),
  title: {
    default: "Wayable | Rutas accesibles",
    template: "%s | Wayable",
  },
  description:
    "Planifica rutas urbanas adaptadas a tus necesidades de accesibilidad.",
  applicationName: "Wayable",
  keywords: [
    "rutas accesibles",
    "accesibilidad",
    "movilidad reducida",
    "silla de ruedas",
    "discapacidad visual",
    "obstáculos urbanos",
    "Gran Canaria",
  ],
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Wayable",
    url: "/",
    title: "Wayable | Rutas accesibles",
    description:
      "Más caminos, menos barreras. Rutas urbanas adaptadas a tus necesidades de accesibilidad.",
  },
  twitter: {
    card: "summary_large_image",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Wayable",
  },
  formatDetection: {
    telephone: false,
  },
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
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
