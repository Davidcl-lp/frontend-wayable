import type { Metadata } from "next";
import { LegalPage } from "@/modules/legal/presentation/LegalPage";

export const metadata: Metadata = { title: "Cookies", alternates: { canonical: "/cookies" } };

export default function CookiesPage(): React.JSX.Element {
  return (
    <LegalPage title="Cookies y almacenamiento" description="Información para mantener tu sesión, preferencias y borradores.">
      <section>
        <h2 className="section-title">Cookie de sesión</h2>
        <p><code>wayable_refresh_token</code> permite mantener y renovar el acceso a tu cuenta. Es una cookie propia, técnica, HttpOnly y Secure en producción, limitada a las funciones de autenticación. Cada renovación establece una nueva caducidad de hasta 30 días. Cerrar sesión la retira.</p>
        <p>Wayable no incorpora cookies de publicidad ni de medición de audiencia. El almacenamiento técnico descrito se usa para funciones que solicitas. Si añadimos otros usos que requieran consentimiento, se ofrecerá la elección antes de activarlos.</p>
      </section>
      <section>
        <h2 className="section-title">Qué se guarda en este navegador</h2>
        <ul>
          <li><code>wayable.preferences.v1</code>: necesidades elegidas, tamaño de texto y si completaste la bienvenida. Permanece hasta que lo cambies o borres los datos del sitio.</li>
          <li><code>wayable.community-obstacle-draft.v2</code>: respuestas y ubicación del borrador de reporte. Se elimina al publicar o al borrar los datos del sitio. La foto seleccionada no se conserva al cerrar o recargar.</li>
          <li>Cachés <code>wayable-shell-*</code> y <code>wayable-static-*</code>: páginas y recursos de la PWA. Se renuevan con versiones de la aplicación o se eliminan al borrar los datos del sitio. No descargan el mapa ni permiten calcular rutas sin conexión.</li>
        </ul>
      </section>
      <section>
        <h2 className="section-title">Cómo borrarlo o bloquearlo</h2>
        <p>Puedes desmarcar tus necesidades en Perfil → Mis necesidades. Para eliminar preferencias, borradores y caché, utiliza la opción de borrar datos de gowayable.app en tu navegador. Bloquear cookies impide mantener la sesión; eliminar datos locales descarta los borradores. Cerrar sesión por sí solo no borra las preferencias del dispositivo.</p>
        <p>El permiso de ubicación se administra por separado en el navegador o en los ajustes del dispositivo. Los recursos de mapa de terceros implican conexiones externas según se explica en la política de privacidad.</p>
      </section>
    </LegalPage>
  );
}
