import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileScreen } from "@/modules/preferences/presentation/screens/ProfileScreen";

export const metadata: Metadata = { title: "Perfil" };

export default function Page(): React.JSX.Element {
  return (
    <Suspense>
      <ProfileScreen />
    </Suspense>
  );
}
