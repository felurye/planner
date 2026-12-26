"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { logout } from "@/app/actions";

const LITERARIOS = [
  { href: "/literario/latino", nome: "Latino-Americana", lombada: "#EE4A23" },
  { href: "/literario/leste", nome: "Leste Asiático", lombada: "#2E9A92" },
];

/**
 * Navegação única do app. Em telas largas fica fixa ao lado; nas estreitas é um popover nativo aberto
 * pelo ícone, que já cuida de Esc, clique fora e devolução do foco.
 */
export function Lateral({ nome, anos }: { nome: string; anos: string[] }) {
  const atual = usePathname();
  const menu = useRef<HTMLElement>(null);
  const item = (href: string, texto: string, lombada?: string) => (
    <li key={href}>
      <Link href={href} aria-current={atual === href ? "page" : atual.startsWith(`${href}/`) ? "true" : undefined} onClick={() => menu.current?.hidePopover()}>
        {lombada && <span className="lombada" style={{ background: lombada }} aria-hidden="true" />}
        {texto}
      </Link>
    </li>
  );

  return (
    <>
      <div className="barra-app">
        <button type="button" popoverTarget="menu-app" aria-label="Abrir menu">
          <Menu size={26} aria-hidden="true" />
        </button>
        <Link href="/painel">Planner</Link>
      </div>
      <nav id="menu-app" ref={menu} popover="auto" className="lateral" aria-label="Navegação principal">
        <Link className="marca" href="/painel" onClick={() => menu.current?.hidePopover()}>Planner</Link>
        <ul>{item("/painel", "Meus planners")}</ul>
        <h2>Planner anual</h2>
        <ul>{anos.map((ano) => item(`/anual/${ano}`, `Almanaque ${ano}`, "#F3B33D"))}</ul>
        <h2>Planner literário</h2>
        <ul>{LITERARIOS.map((l) => item(l.href, l.nome, l.lombada))}</ul>
        <form action={logout}>
          <span>{nome}</span>
          <button type="submit" className="link">Sair</button>
        </form>
      </nav>
    </>
  );
}
