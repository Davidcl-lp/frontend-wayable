import type { Metadata } from "next";
import { ForgotPasswordScreen } from "@/modules/authentication/presentation/screens/ForgotPasswordScreen";

export const metadata: Metadata = { title: "Recuperar la cuenta", robots: { index: false } };

export default function Page(): React.JSX.Element {
  return <ForgotPasswordScreen />;
}
