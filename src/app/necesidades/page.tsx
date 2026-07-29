import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessibilityNeedsScreen } from "@/modules/preferences/presentation/screens/AccessibilityNeedsScreen";

export const metadata: Metadata = { title: "Tus necesidades" };

export default function Page(): React.JSX.Element {
  return (
    <Suspense>
      <AccessibilityNeedsScreen />
    </Suspense>
  );
}
