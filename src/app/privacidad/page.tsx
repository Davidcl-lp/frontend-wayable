import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/modules/legal/presentation/LegalPage";

export const metadata: Metadata = { title: "Privacidad", alternates: { canonical: "/privacidad" } };

export default function PrivacyPage(): React.JSX.Element {
  return (
    <LegalPage title="Política de privacidad" description="Qué datos utiliza Wayable y cómo puedes decidir sobre ellos.">
      <section>
        <h2 className="section-title">Responsable y contacto</h2>
        <p>El responsable de esta beta es David Cabrera Luján, autor del proyecto académico Wayable en Las Palmas de Gran Canaria, España. La aplicación no es un servicio oficial de la Universidad de Las Palmas de Gran Canaria.</p>
        <p>Para consultas o ejercer tus derechos: <a className="text-link" href="mailto:privacidad@gowayable.app">privacidad@gowayable.app</a>.</p>
      </section>
      <section>
        <h2 className="section-title">Datos y finalidades</h2>
        <ul>
          <li><strong>Cuenta:</strong> nombre público o alias, correo y contraseña protegida mediante hash. Se usan para darte acceso y asociar tus aportaciones, sobre la base de la prestación del servicio solicitado.</li>
          <li><strong>Recuperación de la cuenta:</strong> si olvidas tu contraseña, usamos tu correo para enviarte un enlace de un solo uso que caduca en 30 minutos. Solo guardamos una huella cifrada del enlace y la borramos al caducar. Es parte del servicio que solicitas.</li>
          <li><strong>Necesidades de accesibilidad:</strong> pueden revelar datos de salud. Guardarlas en la cuenta es opcional y requiere tu consentimiento explícito (artículo 9.2.a del RGPD). Registramos su fecha y la versión de esta política. Puedes usar una cuenta sin guardarlas.</li>
          <li><strong>Rutas:</strong> origen, destino y necesidades seleccionadas se envían al servidor para calcular el recorrido solicitado, incluso sin cuenta. No se crea un historial de rutas vinculado a tu cuenta.</li>
          <li><strong>Ubicación:</strong> el navegador pide permiso cuando solicitas tu posición. El seguimiento de navegación se procesa en el dispositivo; el origen elegido y la posición de los obstáculos sí se envían para sus respectivas funciones.</li>
          <li><strong>Opiniones sobre lugares:</strong> tu valoración de la accesibilidad (de 1 a 5), tu comentario y la fecha se guardan en nuestra base de datos y se muestran públicamente con tu nombre público. Puedes editarlas o borrarlas cuando quieras y se borran con tu cuenta. No incluyas datos de salud ni de otras personas en el comentario.</li>
          <li><strong>Comunidad:</strong> tipo de obstáculo, descripción, ubicación, fecha, foto opcional, valoraciones y reputación permiten prestar y validar el servicio colaborativo. Tu nombre público y tus reportes son visibles para otras personas. Evita caras, matrículas y datos de terceros; quitamos metadatos de las nuevas imágenes, pero no su contenido visible.</li>
          <li><strong>Asistente de voz (opcional):</strong> si lo activas, la grabación de lo que dices, su transcripción, la conversación y un resumen de la pantalla (origen, destino y necesidades elegidas) se envían a OpenAI para entenderte y responder. En la conversación en directo, tu navegador se conecta directamente con OpenAI con una credencial temporal que le da nuestro servidor; en los modos de dictado y escritura, los datos pasan por nuestro servidor. Si eliges una voz natural, el texto de las respuestas y de las indicaciones de la ruta también se envía a OpenAI para convertirlo en voz; con la voz del móvil no sale del teléfono. Como puede revelar datos de salud, solo se usa con tu consentimiento explícito (artículos 6.1.a y 9.2.a del RGPD), que das al activarlo. Wayable no guarda las grabaciones ni las conversaciones. Puedes desactivarlo en Perfil y seguir usando la aplicación con normalidad. No digas contraseñas ni datos personales al asistente.</li>
          <li><strong>Seguridad:</strong> las sesiones guardan un identificador protegido, IP, navegador y fechas para evitar accesos indebidos y detectar reutilización de credenciales, por interés legítimo en proteger el servicio.</li>
        </ul>
        <p>Para crear una cuenta son obligatorios el nombre público, el correo y la contraseña; sin ellos no podemos darte acceso. Las necesidades, la ubicación y las fotografías son opcionales.</p>
        <p>Las preferencias y los borradores también pueden permanecer en este navegador. Consulta <Link className="text-link" href="/cookies">cookies y almacenamiento local</Link>.</p>
      </section>
      <section>
        <h2 className="section-title">Proveedores y comunicaciones</h2>
        <p>Estos proveedores tratan datos por cuenta de Wayable, como encargados del tratamiento y según sus contratos de tratamiento de datos:</p>
        <ul>
          <li><strong>Amazon Web Services (Lightsail, región de Estocolmo, UE):</strong> servidor de la aplicación y base de datos.</li>
          <li><strong>Supabase (Storage):</strong> almacenamiento de las fotografías de los reportes de obstáculos, sin sus metadatos.</li>
          <li><strong>Cloudflare:</strong> gestión del dominio y reenvío del correo de contacto.</li>
          <li><strong>Resend (región de Irlanda, UE):</strong> envío de los correos de recuperación de la cuenta. Recibe tu correo electrónico, tu nombre público y el enlace de recuperación.</li>
          <li><strong>OpenAI (Estados Unidos):</strong> solo si activas el asistente de voz. Transcribe tu voz, genera las respuestas y, si eliges una voz natural, las lee en voz alta. Según sus condiciones para la API, no usa estos datos para entrenar sus modelos y puede conservarlos hasta 30 días para detectar abusos.</li>
        </ul>
        <p>Amazon, Cloudflare, Resend, Supabase y OpenAI son empresas con sede en Estados Unidos. Si acceden a datos desde fuera del Espacio Económico Europeo, la transferencia se ampara en el Marco de Privacidad de Datos UE-EE. UU. cuando la empresa está adherida o en las cláusulas contractuales tipo aprobadas por la Comisión Europea. No vendemos tus datos ni incorporamos publicidad o analítica comercial.</p>
        <p>El mapa carga recursos de OpenFreeMap y atribuye datos de OpenStreetMap/OpenMapTiles. Estos servidores reciben datos de conexión, como tu IP y los recursos cartográficos solicitados. Las búsquedas de lugares se consultan a Photon desde nuestro servidor; no escribas información personal en ellas. Overpass se ejecuta en nuestra infraestructura con el mapa de Canarias. Las fichas de los lugares (horario, accesibilidad, contacto) salen de ahí, y sus fotos de Wikimedia Commons: las descarga nuestro servidor, así que Wikimedia no recibe ningún dato tuyo.</p>
        <p>Los proveedores pueden operar internacionalmente. Puedes consultar sus condiciones de privacidad en <a className="text-link" href="https://aws.amazon.com/privacy/">AWS</a>, <a className="text-link" href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a>, <a className="text-link" href="https://resend.com/legal/privacy-policy">Resend</a>, <a className="text-link" href="https://supabase.com/privacy">Supabase</a>, <a className="text-link" href="https://openai.com/policies/privacy-policy/">OpenAI</a>, <a className="text-link" href="https://openfreemap.org/privacy/">OpenFreeMap</a> y <a className="text-link" href="https://www.komoot.com/privacy">komoot (Photon)</a>. Cualquier cambio de proveedor o de finalidad se reflejará en esta política.</p>
      </section>
      <section>
        <h2 className="section-title">Cuánto tiempo se conservan</h2>
        <p>La cuenta y sus aportaciones se conservan mientras mantengas la cuenta. Las necesidades guardadas se eliminan cuando retiras el consentimiento o borras la cuenta. Las sesiones duran hasta 30 días, con renovación al utilizarlas; los registros de sesiones caducadas se purgan al arrancar el servidor y cada 24 horas. Las sesiones revocadas se conservan hasta su vencimiento para detectar reutilizaciones.</p>
        <p>Al eliminar la cuenta se borran sus datos relacionados y se solicita el borrado de las fotografías. Los fallos de eliminación de archivos requieren revisión técnica. Las copias manuales de recuperación, si existen, se revisan al atender solicitudes de supresión y no deben restaurar cuentas eliminadas. Los datos que hayas compartido mediante enlaces o que otras personas hayan copiado no pueden retirarse de sus dispositivos desde Wayable.</p>
      </section>
      <section>
        <h2 className="section-title">Tus controles y derechos</h2>
        <p>En Perfil → Mis necesidades puedes retirar el consentimiento: desmarca el guardado en cuenta y guarda los cambios. Desmarca también las necesidades para quitarlas de este dispositivo. En Perfil puedes cerrar sesiones y eliminar tu cuenta confirmando la contraseña.</p>
        <p>Puedes solicitar acceso, rectificación, supresión, limitación, oposición o portabilidad cuando corresponda, escribiendo al contacto indicado. Responderemos en el plazo de un mes, y podremos pedirte que confirmes tu identidad. Retirar el consentimiento no afecta al tratamiento previo basado en él. No hay un botón de exportación automática: la solicitud se atiende por el canal de contacto.</p>
        <p>Puedes presentar una reclamación ante la <a className="text-link" href="https://www.aepd.es/">Agencia Española de Protección de Datos</a>. No se toman decisiones automatizadas con efectos jurídicos sobre ti; las recomendaciones de rutas y el consenso comunitario no certifican accesibilidad.</p>
      </section>
      <section>
        <h2 className="section-title">Edad y cambios</h2>
        <p>Esta beta permite crear cuentas a partir de los 14 años y no ofrece un proceso de autorización parental para menores de esa edad. Si detectas una cuenta que no cumple esta condición, contacta con nosotros.</p>
        <p>La política identifica su versión. Si cambia una finalidad que requiere consentimiento, se solicitará de nuevo antes de aplicarla.</p>
      </section>
    </LegalPage>
  );
}
