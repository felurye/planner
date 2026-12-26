"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "@/components/fields";
import { cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";
import { RITMOS, br, noAno, periodoDe, periodos, segunda, soma, type Ritmo } from "@/planners/anual/plano";

const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const BLOCOS: { ritmo: Ritmo; titulo: string }[] = [
  { ritmo: "semanal", titulo: "Nesta semana" },
  { ritmo: "mensal", titulo: "Neste mês" },
  { ritmo: "trimestral", titulo: "Neste trimestre" },
  { ritmo: "unica", titulo: "Uma vez no ano" },
];

export default function Semana() {
  const { ano, hoje, referencia } = useAno();
  const metas = useDados((d) => d.metas);
  const [dia, setDia] = useState(referencia);
  const inicio = segunda(dia);
  const semana = DIAS.map((_, i) => soma(inicio, i));
  const passos = metas.filter((m) => !m.feito).flatMap((meta) => meta.acoes.map((a) => ({ a, meta, ps: new Map(periodos(a, ano).map((p) => [p.chave, p])) })));
  const diarias = passos.filter((p) => p.a.ritmo === "diaria" && semana.some((d) => p.ps.has(`d${d}`)));
  const ir = (d: string) => setDia(noAno(d, ano));

  return (
    <section className="page grade semana-anual">
      <header className="semana-header">
        <h1>Semana</h1>
        <span>de {br(inicio)} a {br(semana[6])}</span>
        <div className="semana-nav">
          <button type="button" disabled={inicio <= `${ano}-01-01`} onClick={() => ir(soma(dia, -7))}>← Anterior</button>
          <button type="button" onClick={() => setDia(referencia)}>{hoje === referencia ? "Hoje" : `Início de ${ano}`}</button>
          <button type="button" disabled={semana[6] >= `${ano}-12-31`} onClick={() => ir(soma(dia, 7))}>Próxima →</button>
        </div>
      </header>
      {passos.length === 0 && (
        <p>Ainda não há passos para marcar. Abra uma <Link href={`/anual/${ano}/metas`}>meta</Link> e monte o plano de ação.</p>
      )}
      {diarias.length > 0 && (
        <div className="tabela">
          <table className="diarias">
            <thead>
              <tr>
                <th scope="col">Todo dia</th>
                {semana.map((d, i) => <th key={d} scope="col" className={d === hoje ? "hoje" : undefined}>{DIAS[i]}<small>{br(d)}</small></th>)}
              </tr>
            </thead>
            <tbody>
              {diarias.map(({ a, meta, ps }) => (
                <tr key={a.id} style={cores(meta.area.estampa)}>
                  <th scope="row"><Rotulo titulo={a.titulo} meta={meta.titulo} /></th>
                  {semana.map((d) => (
                    <td key={d} className={d === hoje ? "hoje" : undefined}>
                      {ps.has(`d${d}`) && <Check k={`${ano}.acao.${a.id}.d${d}.0`} label={`${a.titulo}, ${br(d)}`} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="blocos">
        {BLOCOS.map(({ ritmo, titulo }) => {
          const { chave, fim } = periodoDe(ritmo, dia);
          const itens = passos.filter((p) => p.a.ritmo === ritmo && p.ps.has(chave));
          if (itens.length === 0) return null;
          return (
            <section key={ritmo}>
              <h2>{titulo}{ritmo !== "unica" && <small> até {br(fim)}</small>}</h2>
              <ul>
                {itens.map(({ a, meta, ps }) => (
                  <li key={a.id} style={cores(meta.area.estampa)}>
                    <Rotulo titulo={a.titulo} meta={meta.titulo} prazo={ritmo === "unica" && a.fim ? ps.get(chave)!.fim : undefined} />
                    <span className="vezes">
                      {Array.from({ length: a.vezes }, (_, n) => (
                        <Check key={n} k={`${ano}.acao.${a.id}.${chave}.${n}`} label={a.vezes === 1 ? a.titulo : `${a.titulo}: ${n + 1} de ${a.vezes} por ${RITMOS[ritmo].por}`} />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function Rotulo({ titulo, meta, prazo }: { titulo: string; meta: string; prazo?: string }) {
  return (
    <span className="passo-rotulo">
      {titulo || "Passo sem título"}
      <small>{meta}{prazo && ` · até ${br(prazo)}`}</small>
    </span>
  );
}
