import { ReactNode } from "react";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { LegalLinks } from "@/shared/components/LegalLinks";
import { PageIntro } from "@/shared/components/PageIntro";

export interface LegalPageProps {
  readonly title: string;
  readonly description: string;
  readonly children: ReactNode;
}

export function LegalPage({ title, description, children }: LegalPageProps): React.JSX.Element {
  return (
    <AppScreen header={<AppHeader title={title} backHref="/perfil" />} contentClassName="screen-stack legal-document">
      <PageIntro title={title} description={description} />
      <p className="screen-note">Versión del 3 de octubre de 2026.</p>
      {children}
      <LegalLinks />
    </AppScreen>
  );
}
