"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppScreen } from "@/shared/components/AppScreen";
import { AssistantEntry } from "@/shared/components/AssistantEntry";
import { Brand } from "@/shared/components/Brand";
import { Button } from "@/shared/components/Button";
import { PioMascot } from "@/shared/components/PioMascot";
import { usePreferences } from "../hooks/usePreferences";

export function WelcomeScreen(): React.JSX.Element {
  const router = useRouter();
  const { completeWelcome } = usePreferences();

  function continueTo(path: string): void {
    completeWelcome();
    router.push(path);
  }

  return (
    <AppScreen tone="inverse" contentClassName="welcome">
      <div className="welcome__top">
        <Brand tone="inverse" />
        <AssistantEntry variant="header" />
      </div>
      <div className="welcome__illustration welcome__illustration--pio">
        <PioMascot />
        <p className="welcome__pio-greeting">¡Hola! Soy Pío. Te acompaño paso a paso.</p>
      </div>
      <div className="welcome__copy">
        <span className="ui-page-intro__eyebrow">Tu ciudad, a tu ritmo</span>
        <h1>
          Más caminos.
          <br />
          Menos barreras.
        </h1>
        <p>Encuentra rutas adaptadas a ti y ayuda a hacer tu ciudad más accesible.</p>
      </div>
      <div className="welcome__actions">
        <Button size="large" fullWidth onClick={(): void => continueTo("/necesidades?volver=/signup")}>
          Empezar
        </Button>
        <Button size="large" fullWidth variant="secondary" onClick={(): void => continueTo("/login")}>
          Ya tengo cuenta
        </Button>
        <Link href="/explorar" className="welcome__skip" onClick={completeWelcome}>
          Explorar sin cuenta <span aria-hidden="true">→</span>
        </Link>
      </div>
    </AppScreen>
  );
}
