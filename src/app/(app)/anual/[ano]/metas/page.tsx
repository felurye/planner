"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Barra } from "@/components/anual";
import { Azulejo, cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";

export default function Metas() {
  const { ano, adicionar } = useAno();
  const { areas, metas } = useDados((d) => ({ areas: d.areas, metas: d.metas.map((m) => ({ ...m, progresso: d.resumo(m) })) }));
  const router = useRouter();

  const criar = (form: FormData) => {
    const titulo = String(form.get("titulo")).trim();
    if (titulo) router.push(`/anual/${ano}/metas/${adicionar("meta.ids", "meta", { titulo, area: String(form.get("area")) })}`);
  };

  return (
    <section className="page grade metas">
      <h1>Metas de {ano}</h1>
      <form className="nova" action={criar}>
        <label>Nova meta <input className="line" name="titulo" required maxLength={160} placeholder="Ex.: ler 24 livros" /></label>
        <label>Área
          <select className="escolha" name="area">
            {areas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
        </label>
        <button type="submit" className="botao cheia">Criar meta</button>
      </form>
      {metas.length === 0 ? (
        <p>Nenhuma meta ainda. Crie uma aqui ou comece pelo <Link href={`/anual/${ano}/visao`}>vision board</Link> e use “Virar meta”.</p>
      ) : (
        <ul className="lista-metas">
          {metas.map((m) => (
            <li key={m.id} style={cores(m.area.estampa)}>
              <Azulejo estampa={m.area.estampa} />
              <div>
                <Link href={`/anual/${ano}/metas/${m.id}`}>{m.titulo || "Meta sem título"}</Link>
                <small>{m.area.nome} · {m.feito ? "cumprida" : m.acoes.length === 0 ? "sem plano ainda" : `${m.acoes.length} ${m.acoes.length === 1 ? "passo" : "passos"}`}</small>
              </div>
              <Barra {...m.progresso} label={`Progresso: ${m.titulo}`} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
