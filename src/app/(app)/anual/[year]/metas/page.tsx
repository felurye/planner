"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProgressBar } from "@/components/yearly";
import { Tile, areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";

export default function Goals() {
  const { year, addItem } = useYear();
  const { areas, goals } = useYearData((d) => ({ areas: d.areas, goals: d.goals.map((m) => ({ ...m, progress: d.summary(m) })) }));
  const router = useRouter();

  const create = (form: FormData) => {
    const title = String(form.get("title")).trim();
    if (title) router.push(`/anual/${year}/metas/meta?id=${addItem("meta.ids", "meta", { titulo: title, area: String(form.get("area")) })}`);
  };

  return (
    <section className="page grid-paper">
      <h1>Metas de {year}</h1>
      <form className="new-item" action={create}>
        <label>Nova meta <input className="line" name="title" required maxLength={160} placeholder="Ex.: ler 24 livros" /></label>
        <label>Área
          <select className="select" name="area" required defaultValue={areas.length === 1 ? areas[0].id : ""}>
            <option value="" disabled>Escolha a área</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <button type="submit" className="button solid">Criar meta</button>
      </form>
      {goals.length === 0 ? (
        <p>Nenhuma meta ainda. Crie uma aqui ou comece pelo <Link href={`/anual/${year}/visao`}>vision board</Link> e use “Virar meta”.</p>
      ) : (
        <ul className="goal-list">
          {goals.map((m) => (
            <li key={m.id} style={areaColors(m.area.pattern)}>
              <Tile pattern={m.area.pattern} />
              <div>
                <Link href={`/anual/${year}/metas/meta?id=${m.id}`}>{m.title || "Meta sem título"}</Link>
                <small>{m.area.name} · {m.done ? "cumprida" : m.steps.length === 0 ? "sem plano ainda" : `${m.steps.length} ${m.steps.length === 1 ? "passo" : "passos"}`}</small>
              </div>
              <ProgressBar {...m.progress} label={`Progresso: ${m.title}`} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
