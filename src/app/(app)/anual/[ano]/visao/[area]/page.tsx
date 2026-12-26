"use client";

import { Type } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { memo, useState } from "react";
import { EnviarFotos } from "@/components/anual";
import { EditorCena, Ferramentas } from "@/components/cena";
import { Area } from "@/components/fields";
import { useCampo } from "@/components/store";
import { Estampa, cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";

export default function AreaDoBoard() {
  const { area: id } = useParams<{ area: string }>();
  const { ano, adicionar } = useAno();
  const [editando, setEditando] = useState<string>();
  // Sem a frase no recorte: digitar nela atualiza só a própria cena.
  const { area, cenas } = useDados((d) => ({
    area: d.areas.find((a) => a.id === id),
    cenas: d.visoes.filter((v) => v.area.id === id).map((v) => ({ id: v.id, imagem: v.imagem, foco: v.foco, meta: d.metas.find((m) => m.visao?.id === v.id)?.id })),
  }));
  if (!area) return <p>Esta área não está no seu ano. <Link href={`/anual/${ano}/visao/areas`}>Escolher áreas</Link></p>;

  return (
    <div className="area-aberta" style={cores(area.estampa)}>
      <header>
        <div>
          <h2>{area.nome}</h2>
          <p>{area.pergunta}</p>
        </div>
        <div className="acoes">
          <EnviarFotos rotulo="Adicionar fotos" varias onFoto={(imagem) => adicionar("visao.ids", "visao", { area: id, imagem })} />
          <button type="button" className="botao" onClick={() => adicionar("visao.ids", "visao", { area: id })}><Type size={18} aria-hidden="true" /> Adicionar frase</button>
        </div>
      </header>
      {cenas.length === 0 && <p>Nenhuma cena ainda. Você pode escolher várias fotos de uma vez, ou começar só com uma frase.</p>}
      <ul className="mural">
        {cenas.map((c) => <Cena key={c.id} id={c.id} imagem={c.imagem} foco={c.foco} meta={c.meta} areaId={id} area={area.nome} estampa={area.estampa} editar={setEditando} />)}
      </ul>
      {editando && <EditorCena key={editando} id={editando} fechar={() => setEditando(undefined)} />}
    </div>
  );
}

type CenaProps = { id: string; imagem: string; foco: string; meta?: string; areaId: string; area: string; estampa: string; editar: (id: string) => void };

const Cena = memo(function Cena({ id, imagem, foco, meta, areaId, area, estampa, editar }: CenaProps) {
  const { ano, adicionar } = useAno();
  const router = useRouter();
  const k = `${ano}.visao.${id}.frase`;
  const frase = useCampo(k).trim();

  return (
    <li className="quadro">
      <div className="cena">
        {imagem ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagem privada: o otimizador do Next não envia o cookie
          <img src={`/imagens/${imagem}`} style={{ objectPosition: foco }} alt={frase || `Foto de ${area}`} loading="lazy" />
        ) : (
          <Estampa estampa={estampa} />
        )}
        <Ferramentas id={id} nome={frase || `cena de ${area}`} editar={editar} />
        <Area k={k} className="placa" label="Frase da cena" rows={2} maxLength={160} placeholder="Como é essa cena em dezembro?" />
      </div>
      <div className="acoes">
        {meta ? (
          <Link className="botao cheia" href={`/anual/${ano}/metas/${meta}`}>Ver meta</Link>
        ) : (
          <button type="button" className="botao cheia" disabled={!frase} title={frase ? undefined : "Escreva a frase primeiro"}
            onClick={() => router.push(`/anual/${ano}/metas/${adicionar("meta.ids", "meta", { titulo: frase, area: areaId, visao: id })}`)}>
            Virar meta
          </button>
        )}
      </div>
    </li>
  );
});
