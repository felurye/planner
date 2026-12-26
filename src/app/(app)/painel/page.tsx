import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Barra } from "@/components/anual";
import { Capa } from "@/components/capa";
import { requireUser } from "@/lib/auth";
import { loadEntries } from "@/lib/entries";
import { anosDoPlanner, lerAno } from "@/planners/anual/ano";
import { CapaAnual, cores } from "@/planners/anual/areas";
import { isoLocal } from "@/planners/anual/plano";
import { latino, leste } from "@/planners/literario";
import "../anual/anual.css";
import "../../inicio.css";

export const metadata = { title: "Meus planners" };
// Tudo aqui depende da sessão (lida dentro do <Suspense>); não há shell instantâneo a validar.
export const instant = false;

export default function Painel() {
  return <Suspense fallback={<p className="loading">Abrindo seus planners…</p>}><Conteudo /></Suspense>;
}

type Caderno = { href: string; nome: string; capa: ReactNode; resumo: string; estampa: string; feito?: number; atalhos: [string, string][]; emUso: boolean };

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

async function Conteudo() {
  const user = await requireUser();
  const literario = loadEntries(user.id, "literario");
  const anual = loadEntries(user.id, "anual");

  // Tipos de planner do sistema. Para criar outro, monte aqui os cadernos dele e crie a rota.
  const usados = new Set(Object.keys(anual).map((k) => k.slice(0, 4)));
  const almanaques = anosDoPlanner(anual).map((ano): Caderno => {
    const { visoes, metas, resumo } = lerAno(ano, isoLocal(new Date()), (k) => anual[k] ?? "");
    const href = `/anual/${ano}`;
    return {
      href, nome: `Almanaque ${ano}`, capa: <CapaAnual ano={ano} />, estampa: "interior", emUso: usados.has(ano),
      resumo: usados.has(ano)
        ? `${plural(visoes.length, "cena no board", "cenas no board")}, ${plural(metas.length, "meta", "metas")}.`
        : "Vision board, metas e plano de ação para acompanhar o ano.",
      feito: metas.length ? metas.reduce((t, m) => t + resumo(m).feito, 0) / metas.length : undefined,
      atalhos: [["Vision board", `${href}/visao`], ["Metas", `${href}/metas`], ["Semana", `${href}/semana`]],
    };
  });

  const lidos = (caderno: string) => Object.keys(literario).filter((k) => new RegExp(`^${caderno}\\.[^.]+\\.lido\\.`).test(k)).length;
  const leitura = (id: "latino" | "leste", nome: string, total: number, descricao: string, estampa: string): Caderno => {
    const emUso = Object.keys(literario).some((k) => k.startsWith(`${id}.`));
    return {
      href: `/literario/${id}`, nome, capa: <Capa caderno={id} />, estampa, emUso, atalhos: [],
      resumo: emUso ? `${lidos(id)} de ${total} livros lidos.` : descricao,
      feito: emUso ? lidos(id) / total : undefined,
    };
  };
  const soma = (grupos: { books: unknown[] }[]) => grupos.reduce((t, g) => t + g.books.length, 0);

  const cadernos = [
    ...almanaques,
    leitura("latino", "Literatura Latino-Americana", soma(latino.temas), "Livros indicados por tema, com espaço para notas.", "trabalho"),
    leitura("leste", "Caligrafias do Leste Asiático", soma(leste.eixos), "Livros indicados por eixo, com espaço para notas.", "saude"),
  ];
  const emUso = cadernos.filter((c) => c.emUso);
  const novos = cadernos.filter((c) => !c.emUso);

  return (
    <div className="inicio">
      <main className="painel">
        <h1>Olá, {user.name}</h1>
        {emUso.length > 0 && (
          <section>
            <h2>Seus planners</h2>
            <ul className="cadernos-uso">
              {emUso.map((c) => (
                <li key={c.href} style={cores(c.estampa)}>
                  <Link href={c.href} aria-hidden="true" tabIndex={-1}>{c.capa}</Link>
                  <div>
                    <h3><Link href={c.href}>{c.nome}</Link></h3>
                    <p>{c.resumo}</p>
                    {c.feito !== undefined && <Barra feito={c.feito} esperado={0} label={`Progresso: ${c.nome}`} />}
                    {c.atalhos.length > 0 && <nav aria-label={`Atalhos: ${c.nome}`}>{c.atalhos.map(([nome, href]) => <Link key={href} href={href}>{nome}</Link>)}</nav>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {novos.length > 0 && (
          <section>
            <h2>{emUso.length ? "Abrir outro" : "Escolha por onde começar"}</h2>
            <ul className="cadernos-novos">
              {novos.map((c) => <li key={c.href}><Link href={c.href}>{c.capa}<strong>{c.nome}</strong><span>{c.resumo}</span></Link></li>)}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
