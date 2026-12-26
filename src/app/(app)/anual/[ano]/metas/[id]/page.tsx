"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Barra } from "@/components/anual";
import { Area, Check, Escolha, Line } from "@/components/fields";
import { Estampa, cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";
import { RITMOS, progresso as progressoDe, type Acao } from "@/planners/anual/plano";

const ritmos = Object.entries(RITMOS).map(([id, r]) => <option key={id} value={id}>{r.nome}</option>);

export default function MetaPage() {
  const { id } = useParams<{ id: string }>();
  const { ano, adicionar, remover, referencia } = useAno();
  const dados = useDados((d) => {
    const meta = d.metas.find((m) => m.id === id);
    return meta && { meta, progresso: d.resumo(meta), areas: d.opcoesArea(meta.area), visoes: d.visoes.map((v) => ({ id: v.id, nome: v.frase || `Foto de ${v.area.nome}` })) };
  });
  const router = useRouter();
  if (!dados) return <section className="page grade"><p>Esta meta não existe mais. <Link href={`/anual/${ano}/metas`}>Ver todas as metas</Link></p></section>;
  const { meta, progresso, areas, visoes } = dados;
  const k = `${ano}.meta.${id}`;

  const novoPasso = (form: FormData) => {
    const titulo = String(form.get("titulo")).trim();
    if (titulo) adicionar(`meta.${id}.acoes`, "acao", { titulo, ritmo: String(form.get("ritmo")), inicio: referencia });
  };
  const excluir = () => {
    if (!confirm("Remover esta meta e o plano dela?")) return;
    remover("meta.ids", id);
    router.push(`/anual/${ano}/metas`);
  };

  return (
    <>
      <div className="spread" style={cores(meta.area.estampa)}>
        <section className="page tema-capa meta-capa">
          {meta.visao?.imagem ? (
            // eslint-disable-next-line @next/next/no-img-element -- imagem privada: o otimizador do Next não envia o cookie
            <img className="estampa" src={`/imagens/${meta.visao.imagem}`} style={{ objectPosition: meta.visao.foco }} alt="" />
          ) : (
            <Estampa estampa={meta.area.estampa} />
          )}
          <div className="meta-placa">
            <span className="rotulo">{meta.area.nome}</span>
            <h1>{meta.titulo || "Meta sem título"}</h1>
            <Barra {...progresso} label="Progresso da meta" />
          </div>
        </section>
        <section className="page grade ficha-meta">
          <label className="campo">Meta <Line k={`${k}.titulo`} label="Título da meta" /></label>
          <div className="pares">
            <label className="campo">Área
              <Escolha k={`${k}.area`} label="Área da meta">
                {areas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </Escolha>
            </label>
            <label className="campo">Quadro que inspira
              <Escolha k={`${k}.visao`} label="Quadro que inspira a meta">
                <option value="">Nenhum</option>
                {visoes.map((v) => <option key={v.id} value={v.id}>{v.nome}</option>)}
              </Escolha>
            </label>
          </div>
          <div className="campo">Por que isso importa <Area k={`${k}.porque`} label="Por que isso importa" rows={3} /></div>
          <h2>Plano de ação</h2>
          {meta.acoes.length === 0 && <p>Quebre a meta em passos pequenos e diga de quanto em quanto tempo cada um acontece.</p>}
          <ul className="passos">
            {meta.acoes.map((a) => <Passo key={a.id} a={a} onRemover={() => confirm("Remover este passo e o que já foi marcado nele?") && remover(`meta.${id}.acoes`, a.id)} />)}
          </ul>
          <form className="nova" action={novoPasso}>
            <label>Novo passo <input className="line" name="titulo" required maxLength={160} placeholder="Ex.: ler 20 páginas" /></label>
            <label>Ritmo <select className="escolha" name="ritmo" defaultValue="semanal">{ritmos}</select></label>
            <button type="submit" className="botao cheia">Adicionar passo</button>
          </form>
          <div className="rodape-meta">
            <Check k={`${k}.feito`} label="Meta cumprida"><span>Meta cumprida</span></Check>
            <button type="button" className="link" onClick={excluir}>Remover meta</button>
          </div>
        </section>
      </div>
      <nav className="pager">
        <Link href={`/anual/${ano}/metas`}>← Todas as metas</Link>
        <Link href={`/anual/${ano}/semana`}>Marcar a semana →</Link>
      </nav>
    </>
  );
}

function Passo({ a, onRemover }: { a: Acao; onRemover: () => void }) {
  const { ano, hoje } = useAno();
  const k = `${ano}.acao.${a.id}`;
  const p = useDados((d) => progressoDe(a, ano, hoje, d.marcado(a.id)));
  const unica = a.ritmo === "unica";

  return (
    <li>
      <Line k={`${k}.titulo`} label="Passo" />
      <div className="passo-ritmo">
        <Escolha k={`${k}.ritmo`} label={`Ritmo de ${a.titulo}`}>{ritmos}</Escolha>
        {a.ritmo !== "diaria" && !unica && (
          <Escolha k={`${k}.vezes`} label={`Vezes por ${RITMOS[a.ritmo].por}`}>
            {Array.from({ length: 10 }, (_, i) => <option key={i} value={i ? i + 1 : ""}>{i + 1}× por {RITMOS[a.ritmo].por}</option>)}
          </Escolha>
        )}
        {!unica && <label>de <Line k={`${k}.inicio`} label={`Começo de ${a.titulo}`} type="date" /></label>}
        <label>até <Line k={`${k}.fim`} label={`Prazo de ${a.titulo}`} type="date" /></label>
      </div>
      <div className="passo-pe">
        <small>{p.total === 0 ? `As datas não caem em ${ano}.` : unica ? (p.feito ? "Feito" : "A fazer") : `${p.feito} de ${p.total} no ano`}</small>
        <button type="button" className="link" onClick={onRemover}>Remover</button>
      </div>
    </li>
  );
}
