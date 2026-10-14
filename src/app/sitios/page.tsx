import type { Metadata } from "next";
import { Suspense } from "react";
import { PlacesListScreen } from "@/modules/places/presentation/screens/PlacesListScreen";

export const metadata: Metadata = {
  title: "Sitios",
  description: "Sitios cercanos con su accesibilidad: filtra por tipo, accesibilidad en silla de ruedas y horario.",
  alternates: { canonical: "/sitios" },
};

export default function Page(): React.JSX.Element {
  return (
    <Suspense>
      <PlacesListScreen />
    </Suspense>
  );
}
