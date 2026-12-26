"use client";

import { Trash2 } from "lucide-react";
import { memo } from "react";
import { Line } from "@/components/fields";
import { Azulejo, ESTAMPAS, cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";

export default function EscolherAreas() {
  const { adicionar, ativarArea } = useAno();
  const linhas = useDados((d) => d.todasAreas.map((a) => {
    const ativa = d.areas.some((x) => x.id === a.id);
    return { ...a, ativa, ultima: ativa && d.areas.length === 1, emUso: [...d.visoes, ...d.metas].some((x) => x.area.id === a.id) };
  }));

  const criar = (form: FormData) => {
    const nome = String(form.get("nome")).trim();
    if (nome) ativarArea(adicionar("areas.minhas", "area", { nome, estampa: "sol" }), true);
  };

  return (
    <div className="escolher">
      <h2>Áreas do meu ano</h2>
      <p>Marque o que você quer trabalhar, mude os nomes e troque as estampas. Uma área desmarcada sai do board, mas as fotos ficam guardadas para quando você marcar de novo.</p>
      <form className="nova" action={criar}>
        <label>Nova área <input className="line" name="nome" required maxLength={40} placeholder="Ex.: maternidade, ateliê, inglês" /></label>
        <button type="submit" className="botao cheia">Criar área</button>
      </form>
      <ul>{linhas.map((a) => <Linha key={a.id} {...a} />)}</ul>
    </div>
  );
}

type LinhaProps = { id: string; nome: string; estampa: string; propria: boolean; ativa: boolean; ultima: boolean; emUso: boolean };

const Linha = memo(function Linha(a: LinhaProps) {
  const { ativa, ultima, emUso } = a;
  const { ano, set, ativarArea, remover } = useAno();
  const k = `${ano}.area.${a.id}`;

  return (
    <li style={cores(a.estampa)}>
      <label className="check" title={ultima ? "Deixe pelo menos uma área no ano" : undefined}>
        <input type="checkbox" checked={ativa} disabled={ultima} onChange={(e) => ativarArea(a.id, e.target.checked)} aria-label={`${a.nome} no meu ano`} />
        <span className="box" aria-hidden="true" />
      </label>
      <Azulejo estampa={a.estampa} />
      <Line k={`${k}.nome`} label={`Nome da área ${a.nome}`} placeholder={a.nome} maxLength={40} />
      <fieldset className="estampas">
        <legend>Estampa de {a.nome}</legend>
        {Object.entries(ESTAMPAS).map(([id, e]) => (
          <label key={id} title={e.nome}>
            <input type="radio" name={`estampa-${a.id}`} checked={a.estampa === id} onChange={() => set(`${k}.estampa`, id, true)} aria-label={e.nome} />
            <Azulejo estampa={id} />
          </label>
        ))}
      </fieldset>
      {a.propria && !emUso && !ultima && (
        <button type="button" className="fechar" title="Remover" aria-label={`Remover a área ${a.nome}`} onClick={() => { if (ativa) ativarArea(a.id, false); remover("areas.minhas", a.id); }}><Trash2 size={20} aria-hidden="true" /></button>
      )}
    </li>
  );
});
