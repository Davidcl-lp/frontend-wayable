import type { Metadata } from "next";
import { LegalPage } from "@/modules/legal/presentation/LegalPage";

export const metadata: Metadata = { title: "Aviso legal y condiciones", alternates: { canonical: "/aviso-legal" } };

export default function LegalNoticePage(): React.JSX.Element {
  return (
    <LegalPage title="Aviso legal y condiciones" description="Condiciones de uso de la beta académica de Wayable.">
      <section>
        <h2 className="section-title">Identificación del proyecto</h2>
        <p>Wayable es un proyecto de Trabajo de Fin de Título de David Cabrera Luján, desarrollado en Las Palmas de Gran Canaria, España. Esta beta gratuita y sin publicidad se publica en gowayable.app. No representa un servicio oficial de la universidad ni de una administración pública.</p>
        <p>Contacto: <a className="text-link" href="mailto:privacidad@gowayable.app">privacidad@gowayable.app</a>.</p>
      </section>
      <section>
        <h2 className="section-title">Rutas e información disponible</h2>
        <p>El cálculo está limitado a las Islas Canarias. Wayable recomienda recorridos según las necesidades elegidas y los datos disponibles. Puede haber información incompleta, antigua o incorrecta. La cobertura de datos y el consenso comunitario no garantizan que un trayecto sea transitable o seguro.</p>
        <p>La navegación sigue tu posición cuando autorizas el GPS y te indica cada maniobra con texto, voz y vibración. Las indicaciones son una ayuda: comprueba siempre las condiciones reales del entorno. El servicio no sustituye asistencia personal ni servicios de emergencia.</p>
      </section>
      <section>
        <h2 className="section-title">Cuenta y aportaciones</h2>
        <p>Para crear una cuenta debes tener al menos 14 años. Usa información de acceso que controles y protege tu contraseña. Puedes explorar y planificar sin cuenta; publicar y valorar requiere autenticación.</p>
        <p>Las opiniones sobre lugares deben basarse en tu propia visita y referirse a su accesibilidad. Wayable puede retirar las que incumplan estas condiciones, por ejemplo por ser ofensivas, publicitarias, falsas o por incluir datos personales de otras personas.</p>
        <p>Publica observaciones que hayas realizado, con descripciones pertinentes y fotografías propias o autorizadas. No incluyas datos personales ajenos, contenido ofensivo, publicidad ni reportes deliberadamente falsos. Al enviar una aportación autorizas su almacenamiento y presentación dentro de Wayable para informar a la comunidad y calcular rutas; conservas los derechos que te correspondan sobre ella.</p>
        <p>Una valoración comunitaria es una observación, no una verificación profesional. La aplicación puede cambiar durante la beta y sufrir interrupciones. Estas condiciones no excluyen derechos ni responsabilidades que resulten exigibles legalmente.</p>
      </section>
      <section>
        <h2 className="section-title">Cartografía y atribución</h2>
        <p>Datos © <a className="text-link" href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>, sujetos a sus condiciones y licencia ODbL. La cartografía utiliza OpenFreeMap y OpenMapTiles. Las licencias de terceros se conservan y no se sustituyen por estas condiciones.</p>
      </section>
    </LegalPage>
  );
}
