import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginScreen } from "@/modules/authentication/presentation/screens/LoginScreen";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function Page(): React.JSX.Element {
  return (
    <Suspense>
      <LoginScreen />
    </Suspense>
  );
}
