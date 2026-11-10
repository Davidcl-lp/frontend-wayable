import type { Metadata } from "next";
import { ResetPasswordScreen } from "@/modules/authentication/presentation/screens/ResetPasswordScreen";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  robots: { index: false },
  referrer: "no-referrer",
};

export default function Page(): React.JSX.Element {
  return <ResetPasswordScreen />;
}
