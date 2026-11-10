"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { FiList, FiMap, FiUser, FiUsers } from "react-icons/fi";
import { joinClassNames } from "../utils/joinClassNames";
import { AssistantEntry } from "./AssistantEntry";
import { Brand } from "./Brand";

interface AppTab {
  readonly href: string;
  readonly label: string;
  readonly icon: ReactNode;
  readonly sections: readonly string[];
}

const appTabs: readonly AppTab[] = [
  {
    href: "/explorar",
    label: "Explorar",
    icon: <FiMap />,
    sections: ["/", "/explorar", "/planificar", "/recorrido", "/necesidades"],
  },
  { href: "/sitios", label: "Sitios", icon: <FiList />, sections: ["/sitios", "/lugar"] },
  { href: "/comunidad", label: "Comunidad", icon: <FiUsers />, sections: ["/comunidad"] },
  { href: "/perfil", label: "Perfil", icon: <FiUser />, sections: ["/perfil"] },
];

function isTabActive(tab: AppTab, pathname: string): boolean {
  return tab.sections.some((section: string): boolean =>
    section === "/" ? pathname === "/" : pathname === section || pathname.startsWith(`${section}/`),
  );
}

export function AppTabBar(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <nav className="app-tab-bar" aria-label="Navegación principal">
      <span className="app-tab-bar__brand">
        <Brand compact />
      </span>
      <ul className="app-tab-bar__list">
        {appTabs.slice(0, 2).map((tab: AppTab): React.JSX.Element => renderTab(tab, pathname))}
                <li className="app-tab-bar__assistant">
          <AssistantEntry variant="tab" />
        </li>
        {appTabs.slice(2).map((tab: AppTab): React.JSX.Element => renderTab(tab, pathname))}
      </ul>
    </nav>
  );
}

function renderTab(tab: AppTab, pathname: string): React.JSX.Element {
  const isActive = isTabActive(tab, pathname);

  return (
    <li key={tab.href}>
      <Link
        href={tab.href}
        className={joinClassNames("app-tab", isActive && "app-tab--active")}
        aria-current={isActive ? "page" : undefined}
      >
        <span className="app-tab__icon" aria-hidden="true">
          {tab.icon}
        </span>
        <span className="app-tab__label">{tab.label}</span>
      </Link>
    </li>
  );
}
