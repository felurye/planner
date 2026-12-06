import Link from "next/link";
import { notFound } from "next/navigation";
import { Svg } from "@/components/capa";
import { Area, Check, Line } from "@/components/fields";
import { ANO, MESES, leste, semanasDoMes } from "@/planners/literario";

const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

// Todas as rotas vêm de generateStaticParams; a espera real é a sessão, já em <Suspense> no layout.
export const instant = false;

export function generateStaticParams() {
  return MESES.map((_, i) => ({ mes: String(i + 1) }));
}

export default async function Mes({ params }: PageProps<"/literario/leste/mes/[mes]">) {
  const mes = Number((await params).mes);
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) notFound();
  const k = `leste.mes.${ANO}-${mes}`;

  return (
    <main className="leste">
      <div className="spread">
        <section className="page grade">
          <header className="mes-header">
            <Svg markup={leste.monthIcons[mes - 1]} className="icone" />
            <h1>{MESES[mes - 1]}</h1>
            <span>{ANO}</span>
          </header>
          <div className="cal">
            {DIAS.map((d) => <span key={d} className="dow">{d}</span>)}
            {semanasDoMes(ANO, mes).flat().map((d, i) =>
              d ? (
                <Check key={i} k={`${k}.dia.${d}`} label={`Li no dia ${d}`}>
                  <span className="dia">{d}</span>
                </Check>
              ) : (
                <span key={i} className="vazio" />
              ),
            )}
          </div>
          <p className="dica">Marque os dias em que leu.</p>
        </section>
        <section className="page grade">
          <h2>Leituras do mês</h2>
          <ul className="lines">
            {[0, 1, 2, 3, 4].map((i) => (
              <li key={i}>
                <Line k={`${k}.leitura.${i}`} label={`Leitura do mês ${i + 1}`} />
                <Check k={`${k}.leitura.${i}.lido`} label={`Leitura ${i + 1} concluída`} />
              </li>
            ))}
          </ul>
          <h2>Prioridades</h2>
          <ul className="lines">
            {[0, 1, 2, 3].map((i) => (
              <li key={i}><Line k={`${k}.prioridade.${i}`} label={`Prioridade ${i + 1}`} /></li>
            ))}
          </ul>
          <h2>Notas</h2>
          <Area k={`${k}.notas`} label={`Notas de ${MESES[mes - 1]}`} rows={6} />
        </section>
      </div>
      <nav className="pager">
        {mes > 1 && <Link href={`/literario/leste/mes/${mes - 1}`}>← {MESES[mes - 2]}</Link>}
        <Link href="/literario/leste/ano">{ANO} em um olhar</Link>
        {mes < 12 && <Link href={`/literario/leste/mes/${mes + 1}`}>{MESES[mes]} →</Link>}
      </nav>
    </main>
  );
}
