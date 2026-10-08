import type { Metadata } from "next";
import { Suspense } from "react";
import { PlanRouteScreen } from "@/modules/navigation/presentation/screens/PlanRouteScreen";

export const metadata: Metadata = { title: "Planificar ruta" };

export default function Page(): React.JSX.Element {
  return (
    <Suspense>
      <PlanRouteScreen />
    </Suspense>
  );
}
