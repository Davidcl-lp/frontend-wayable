import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpScreen } from "@/modules/authentication/presentation/screens/SignUpScreen";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function Page(): React.JSX.Element {
  return (
    <Suspense>
      <SignUpScreen />
    </Suspense>
  );
}
