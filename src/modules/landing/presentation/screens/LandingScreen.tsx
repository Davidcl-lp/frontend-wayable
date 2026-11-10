import { ReactNode } from "react";
import { LegalLinks } from "@/shared/components/LegalLinks";
import {
  FiAlertTriangle,
  FiCheck,
  FiMapPin,
  FiMonitor,
  FiNavigation,
  FiSliders,
  FiSmartphone,
  FiThumbsUp,
  FiUsers,
  FiWifiOff,
  FiZap,
} from "react-icons/fi";
import { TbRoute } from "react-icons/tb";
import {
  AccessibilityProfileOption,
  accessibilityProfileOptions,
} from "@/modules/navigation/domain/models/AccessibilityProfile";
import { accessibilityProfileIcons } from "@/modules/navigation/presentation/accessibilityProfileIcons";
import { Brand } from "@/shared/components/Brand";
import { getButtonClassName } from "@/shared/components/Button";
import { RouteIllustration } from "@/shared/components/RouteIllustration";
import { InstallGuide } from "../components/InstallGuide";
import { StartUsingLink } from "../components/StartUsingLink";
import "../landing.css";

interface LandingFeature {
  readonly icon: ReactNode;
  readonly title: string;
  readonly description: string;
}

interface FrequentQuestion {
  readonly question: string;
  readonly answer: string;
}

const sectionLinks: readonly { readonly href: string; readonly label: string }[] = [
  { href: "#objetivos", label: "Objetivos" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#perfiles", label: "Perfiles" },
  { href: "#instalar", label: "Instalar la app" },
  { href: "#preguntas", label: "Preguntas" },
];

const objectives: readonly LandingFeature[] = [
  {
    icon: <TbRoute />,
    title: "Rutas accesibles en el mapa",
    description:
      "Calcula recorridos a pie que evitan escaleras, pendientes y barreras según cómo te desplazas.",
  },
  {
    icon: <FiSliders />,
    title: "Perfiles según tu discapacidad",
    description:
      "Elige una o varias necesidades. Wayable combina sus reglas y aplica siempre la más restrictiva.",
  },
  {
    icon: <FiAlertTriangle />,
    title: "Reporte colaborativo de barreras",
    description:
      "Avisa de obras, aceras bloqueadas o rampas rotas con foto y ubicación para que nadie se tope con ellas.",
  },
  {
    icon: <FiThumbsUp />,
    title: "Validación de la comunidad",
    description:
      "Los reportes se confirman o descartan con votos y la reputación de quien los publica.",
  },
  {
    icon: <FiMapPin />,
    title: "Geolocalización y mapas interactivos",
    description:
      "Empieza desde tu ubicación, busca destinos y sigue la ruta paso a paso con avisos claros.",
  },
  {
    icon: <FiSmartphone />,
    title: "Accesible en móvil y ordenador",
    description:
      "Diseño pensado para lectores de pantalla, teclado, texto grande y uso con una mano.",
  },
];

const steps: readonly LandingFeature[] = [
  {
    icon: <FiSliders />,
    title: "Cuéntanos cómo te mueves",
    description: "Elige tus necesidades de accesibilidad. Puedes cambiarlas cuando quieras.",
  },
  {
    icon: <FiNavigation />,
    title: "Planifica tu ruta",
    description:
      "Indica origen y destino. Verás distancia, tiempo, avisos y la calidad de los datos de cada tramo.",
  },
  {
    icon: <FiUsers />,
    title: "Recorre y comparte lo que encuentres",
    description:
      "Sigue las indicaciones y reporta las barreras nuevas para mejorar las rutas de todos.",
  },
];

const installBenefits: readonly LandingFeature[] = [
  {
    icon: <FiSmartphone />,
    title: "Icono en tu pantalla de inicio",
    description: "Sin tiendas de aplicaciones y sin ocupar apenas espacio.",
  },
  {
    icon: <FiZap />,
    title: "Pantalla completa y más rápida",
    description: "Se abre como una app, sin barras del navegador.",
  },
  {
    icon: <FiWifiOff />,
    title: "Interfaz disponible sin conexión",
    description: "Las pantallas visitadas cargan sin red; las rutas nuevas sí la necesitan.",
  },
];

const frequentQuestions: readonly FrequentQuestion[] = [
  {
    question: "¿Dónde funciona?",
    answer:
      "Wayable está en beta y por ahora solo tiene datos de las Islas Canarias. Fuera de Canarias no puede calcular rutas.",
  },
  {
    question: "¿Cuánto cuesta?",
    answer: "Nada. Es un proyecto académico gratuito y sin publicidad.",
  },
  {
    question: "¿Necesito crear una cuenta?",
    answer:
      "No para explorar el mapa y calcular rutas. La cuenta sirve para guardar tus necesidades en cualquier dispositivo y para reportar y votar barreras.",
  },
  {
    question: "¿Es una app de la tienda?",
    answer:
      "Es una aplicación web progresiva (PWA): se usa desde el navegador y, si quieres, se instala en tu pantalla de inicio en unos segundos.",
  },
  {
    question: "¿De dónde salen los datos?",
    answer:
      "Del mapa colaborativo OpenStreetMap y de los reportes validados por la comunidad. Wayable indica la cobertura de datos de cada ruta y nunca garantiza que un recorrido sea seguro.",
  },
  {
    question: "¿Qué hacéis con mi ubicación?",
    answer:
      "Sirve para centrar el mapa y calcular la ruta desde donde estás. El navegador te pide permiso y siempre puedes elegir el origen a mano.",
  },
];

export function LandingScreen(): React.JSX.Element {
  return (
    <div className="landing">
      <a className="landing__skip" href="#contenido">
        Saltar al contenido
      </a>
      <header className="landing-header">
        <div className="landing__container landing-header__inner">
          <Brand href="/" destinationLabel="ir al inicio" />
          <nav aria-label="Secciones">
            <ul className="landing-header__links">
              {sectionLinks.map(
                (link): React.JSX.Element => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <StartUsingLink size="medium" />
        </div>
      </header>

      <main id="contenido">
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing__container landing-hero__inner">
            <div className="landing-hero__copy">
              <p className="landing__eyebrow">Beta abierta · Islas Canarias</p>
              <h1 id="landing-title">Rutas urbanas que se adaptan a tu forma de moverte</h1>
              <p className="landing-hero__lead">
                Wayable calcula recorridos a pie según tus necesidades de accesibilidad y suma
                los avisos de la comunidad sobre obras, aceras bloqueadas o rampas rotas.
              </p>
              <div className="landing-hero__actions">
                <StartUsingLink>Empezar a usar en el navegador</StartUsingLink>
                <a href="#instalar" className={getButtonClassName({ variant: "secondary", size: "large" })}>
                  Instalar como app
                </a>
              </div>
              <ul className="landing-hero__facts">
                <li>
                  <FiCheck aria-hidden="true" /> Gratis y sin publicidad
                </li>
                <li>
                  <FiCheck aria-hidden="true" /> Sin descargar nada de una tienda
                </li>
                <li>
                  <FiCheck aria-hidden="true" /> Móvil y ordenador
                </li>
              </ul>
              <p className="landing-hero__beta" role="note">
                <FiAlertTriangle aria-hidden="true" />
                <span>
                  <strong>Versión beta.</strong> Por ahora solo calcula rutas en las Islas
                  Canarias y puede contener errores.
                </span>
              </p>
            </div>

            <div className="landing-device" aria-hidden="true">
              <div className="landing-device__screen">
                <RouteIllustration className="landing-device__map" />
                <div className="landing-device__search">
                  <FiMapPin /> Parque Santa Catalina
                </div>
                <div className="landing-device__card">
                  <span className="landing-device__card-title">Ruta accesible</span>
                  <span className="landing-device__card-meta">850 m · 12 min · sin escaleras</span>
                  <span className="landing-device__chips">
                    <span>{accessibilityProfileIcons.wheelchair} Silla de ruedas</span>
                    <span>{accessibilityProfileIcons.hearing_impairment} Auditiva</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="objetivos" className="landing-section" aria-labelledby="objetivos-title">
          <div className="landing__container">
            <SectionHeading
              id="objetivos-title"
              eyebrow="Objetivos"
              title="Moverse por la ciudad sin sorpresas"
              description="Las barreras urbanas cambian cada día y los mapas habituales no las tienen en cuenta. Wayable nace para que cada persona encuentre un camino que pueda recorrer."
            />
            <ul className="landing-grid landing-grid--three">
              {objectives.map(
                (objective: LandingFeature): React.JSX.Element => (
                  <FeatureCard key={objective.title} feature={objective} />
                ),
              )}
            </ul>
          </div>
        </section>

        <section
          id="como-funciona"
          className="landing-section landing-section--tinted"
          aria-labelledby="como-funciona-title"
        >
          <div className="landing__container">
            <SectionHeading id="como-funciona-title" eyebrow="Cómo funciona" title="Tres pasos hasta tu destino" />
            <ol className="landing-steps">
              {steps.map(
                (step: LandingFeature, index: number): React.JSX.Element => (
                  <li key={step.title} className="landing-step">
                    <span className="landing-step__number" aria-hidden="true">
                      {index + 1}
                    </span>
                    <span className="landing-step__icon" aria-hidden="true">
                      {step.icon}
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </li>
                ),
              )}
            </ol>
          </div>
        </section>

        <section id="perfiles" className="landing-section" aria-labelledby="perfiles-title">
          <div className="landing__container">
            <SectionHeading
              id="perfiles-title"
              eyebrow="Perfiles"
              title="Cinco perfiles que puedes combinar"
              description="Si eliges varios, una calle se evita cuando cualquiera de ellos la descarta y cada penalización usa el valor más alto."
            />
            <ul className="landing-grid landing-grid--profiles">
              {accessibilityProfileOptions.map(
                (option: AccessibilityProfileOption): React.JSX.Element => (
                  <li key={option.value} className="landing-profile">
                    <span className="landing-profile__icon" aria-hidden="true">
                      {accessibilityProfileIcons[option.value]}
                    </span>
                    <h3>{option.label}</h3>
                    <p>{option.description}</p>
                  </li>
                ),
              )}
            </ul>
          </div>
        </section>

        <section className="landing-section landing-section--tinted" aria-labelledby="comunidad-title">
          <div className="landing__container landing-split">
            <SectionHeading
              id="comunidad-title"
              eyebrow="Comunidad"
              title="Un mapa que mejora con cada aviso"
              description="Quien encuentra una barrera la reporta con foto y ubicación. Otras personas la confirman o la descartan y la ruta la tiene en cuenta según el consenso y la reputación de quien la publica."
            />
            <ul className="landing-checklist">
              <li>
                <FiCheck aria-hidden="true" /> Reportes con fotografía, tipo de barrera y ubicación exacta
              </li>
              <li>
                <FiCheck aria-hidden="true" /> Votos para confirmar que sigue ahí o que ya se resolvió
              </li>
              <li>
                <FiCheck aria-hidden="true" /> Reputación que da más peso a los avisos fiables
              </li>
              <li>
                <FiCheck aria-hidden="true" /> Las barreras confirmadas cambian las rutas de todos
              </li>
            </ul>
          </div>
        </section>

        <section id="instalar" className="landing-section" aria-labelledby="instalar-title">
          <div className="landing__container landing-split landing-split--install">
            <div>
              <SectionHeading
                id="instalar-title"
                eyebrow="Instalar la app"
                title="Llévala en el móvil como una app más"
                description="Wayable es una aplicación web progresiva (PWA). Funciona en el navegador y también puedes instalarla en tu pantalla de inicio."
              />
              <ul className="landing-benefits">
                {installBenefits.map(
                  (benefit: LandingFeature): React.JSX.Element => (
                    <li key={benefit.title}>
                      <span className="landing-benefits__icon" aria-hidden="true">
                        {benefit.icon}
                      </span>
                      <span>
                        <strong>{benefit.title}</strong>
                        {benefit.description}
                      </span>
                    </li>
                  ),
                )}
              </ul>
            </div>
            <InstallGuide />
          </div>
        </section>

        <section
          id="preguntas"
          className="landing-section landing-section--tinted"
          aria-labelledby="preguntas-title"
        >
          <div className="landing__container landing__container--narrow">
            <SectionHeading id="preguntas-title" eyebrow="Preguntas frecuentes" title="Lo que suele preguntarse" />
            <div className="landing-faq">
              {frequentQuestions.map(
                (item: FrequentQuestion): React.JSX.Element => (
                  <details key={item.question} className="landing-faq__item">
                    <summary>{item.question}</summary>
                    <p>{item.answer}</p>
                  </details>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="landing-cta" aria-labelledby="cta-title">
          <div className="landing__container landing-cta__inner">
            <div>
              <h2 id="cta-title">¿Planificamos tu próxima ruta?</h2>
              <p>Ábrela ahora en el navegador. Sin cuenta y sin instalar nada.</p>
            </div>
            <div className="landing-cta__actions">
              <StartUsingLink variant="surface">Empezar a usar</StartUsingLink>
              <StartUsingLink href="/necesidades?volver=/signup" variant="ghost">
                Crear una cuenta
              </StartUsingLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <LegalLinks />
        <div className="landing__container landing-footer__inner">
          <Brand href="/" destinationLabel="ir al inicio" />
          <p>
            Proyecto de Trabajo de Fin de Título. Versión beta disponible solo en las Islas
            Canarias.
          </p>
          <p>
            Datos del mapa ©{" "}
            <a href="https://www.openstreetmap.org/copyright" rel="noreferrer" target="_blank">
              colaboradores de OpenStreetMap
            </a>
            .
          </p>
          <p className="landing-footer__devices">
            <FiMonitor aria-hidden="true" /> Navegador <FiSmartphone aria-hidden="true" /> iPhone y
            Android
          </p>
        </div>
      </footer>
    </div>
  );
}

interface SectionHeadingProps {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
}

function SectionHeading({ id, eyebrow, title, description }: SectionHeadingProps): React.JSX.Element {
  return (
    <div className="landing-heading">
      <p className="landing__eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {description && <p className="landing-heading__description">{description}</p>}
    </div>
  );
}

function FeatureCard({ feature }: { readonly feature: LandingFeature }): React.JSX.Element {
  return (
    <li className="landing-feature">
      <span className="landing-feature__icon" aria-hidden="true">
        {feature.icon}
      </span>
      <h3>{feature.title}</h3>
      <p>{feature.description}</p>
    </li>
  );
}
