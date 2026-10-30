import Link from "next/link";

export function LegalLinks(): React.JSX.Element {
  return (
    <nav className="legal-links" aria-label="Información legal">
      <Link className="text-link" href="/privacidad">Privacidad</Link>
      <Link className="text-link" href="/cookies">Cookies</Link>
      <Link className="text-link" href="/aviso-legal">Aviso legal y condiciones</Link>
    </nav>
  );
}
