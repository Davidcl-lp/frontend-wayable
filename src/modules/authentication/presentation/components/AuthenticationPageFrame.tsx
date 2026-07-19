import { ReactNode } from "react";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Brand } from "@/shared/components/Brand";
import { PageIntro } from "@/shared/components/PageIntro";

export interface AuthenticationPageFrameProps {
  readonly screenTitle: string;
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly description: string;
  readonly backHref: string;
  readonly showBrand?: boolean;
  readonly children: ReactNode;
}

export function AuthenticationPageFrame({
  screenTitle,
  eyebrow,
  title,
  description,
  backHref,
  showBrand = false,
  children,
}: AuthenticationPageFrameProps): React.JSX.Element {
  return (
    <AppScreen
      header={<AppHeader title={screenTitle} backHref={backHref} />}
      contentClassName="screen-stack auth-screen"
    >
      {showBrand && <Brand />}
      <PageIntro eyebrow={eyebrow} title={title} description={description} />
      {children}
    </AppScreen>
  );
}
