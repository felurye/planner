"use client";

import { Folder, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { plannerYears } from "@/planners/anual/year-turn";
import { yearlyName } from "@/planners/anual/plan";
import { READINGS_NAME } from "@/planners/literario";
import { Logo } from "./logo";
import { useSession, useValues } from "./vault";

const READING = [
  { href: "/literario/leituras", name: READINGS_NAME, spine: "#E9B9C4" },
  { href: "/literario/latino", name: "Latino-Americana", spine: "#EE4A23" },
  { href: "/literario/leste", name: "Leste Asiático", spine: "#2E9A92" },
  { href: "/literario/curadoria", name: "Curadoria de Cabeceira", spine: "#E4566E" },
];

/**
 * Navegação única do app. Em telas largas fica fixa ao lado; nas estreitas é um popover nativo aberto
 * pelo ícone, que já cuida de Esc, clique fora e devolução do foco.
 */
export function Sidebar() {
  const { vault } = useSession();
  const years = plannerYears(useValues("anual"));
  const current = usePathname();
  const menu = useRef<HTMLElement>(null);
  const item = (href: string, text: string, spine?: string) => (
    <li key={href}>
      <Link href={href} aria-current={current === href ? "page" : current.startsWith(`${href}/`) ? "true" : undefined} onClick={() => menu.current?.hidePopover()}>
        {spine && <span className="spine" style={{ background: spine }} aria-hidden="true" />}
        {text}
      </Link>
    </li>
  );

  return (
    <>
      <div className="app-bar">
        <button type="button" popoverTarget="app-menu" aria-label="Abrir menu">
          <Menu size={26} aria-hidden="true" />
        </button>
        <Link href="/painel"><Logo onDark /></Link>
      </div>
      <nav id="app-menu" ref={menu} popover="auto" className="sidebar" aria-label="Navegação principal">
        <Link className="brand" href="/painel" onClick={() => menu.current?.hidePopover()}><Logo onDark /></Link>
        <ul>{item("/painel", "Meus planners")}</ul>
        <h2>Planner anual</h2>
        <ul>{years.map((year) => item(`/anual/${year}`, yearlyName(year), "#F3B33D"))}</ul>
        <h2>Planner literário</h2>
        <ul>{READING.map((l) => item(l.href, l.name, l.spine))}</ul>
        <h2 className="footer"><Folder size={18} role="img" aria-label="Pasta:" /> {vault.folder.name}</h2>
        <ul>{item("/dados", "Meus dados")}</ul>
      </nav>
    </>
  );
}
