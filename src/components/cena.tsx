"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { lerFoco } from "@/planners/anual/ano";
import { Estampa, cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";
import { EnviarFotos } from "./anual";
import { Area, Escolha } from "./fields";
import { useCampo } from "./store";

/** Lápis e lixeira sobre a foto. `editar` recebe o id da cena. */
export function Ferramentas({ id, nome, editar }: { id: string; nome: string; editar: (id: string) => void }) {
  const { removerCena } = useAno();
  return (
    <div className="ferramentas">
      <button type="button" title="Editar" aria-label={`Editar: ${nome}`} onClick={() => editar(id)}><Pencil size={20} aria-hidden="true" /></button>
      <button type="button" title="Remover" aria-label={`Remover: ${nome}`} onClick={() => removerCena(id)}><Trash2 size={20} aria-hidden="true" /></button>
    </div>
  );
}

export function EditorCena({ id, fechar }: { id: string; fechar: () => void }) {
  const { ano, removerCena, trocarFoto } = useAno();
  const dados = useDados((d) => {
    const v = d.visoes.find((x) => x.id === id);
    return v && { imagem: v.imagem, foco: v.foco, area: v.area, areas: d.opcoesArea(v.area) };
  });
  const janela = useRef<HTMLDialogElement>(null);
  useEffect(() => { janela.current?.showModal(); }, []);
  if (!dados) return null;
  const { imagem, foco, area, areas } = dados;
  const k = `${ano}.visao.${id}`;

  return (
    <dialog ref={janela} className="editor" style={cores(area.estampa)} aria-labelledby="editor-titulo" onClose={fechar}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="editor-corpo">
        <header>
          <h2 id="editor-titulo">Editar cena</h2>
          <button type="button" className="fechar" aria-label="Fechar" onClick={() => janela.current?.close()}><X size={24} aria-hidden="true" /></button>
        </header>
        <div className="editor-foto">
          {imagem ? <Enquadrar k={`${k}.foco`} imagem={imagem} /> : <div className="sem-foto"><Estampa estampa={area.estampa} /></div>}
        </div>
        <div className="editor-campos">
          {imagem && (
            <div className="previa">
              {/* eslint-disable-next-line @next/next/no-img-element -- imagem privada: o otimizador do Next não envia o cookie */}
              <img src={`/imagens/${imagem}`} style={{ objectPosition: foco }} alt="" />
              <p>Assim ela aparece no board. Toque ou arraste na foto para escolher o que não pode ser cortado.</p>
            </div>
          )}
          <div className="campo">Frase <Area k={`${k}.frase`} label="Frase da cena" rows={2} maxLength={160} placeholder="Como é essa cena em dezembro?" /></div>
          <label className="campo">Área
            <Escolha k={`${k}.area`} label="Área da cena">{areas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}</Escolha>
          </label>
          <div className="acoes">
            <EnviarFotos rotulo={imagem ? "Trocar foto" : "Pôr foto"} onFoto={(nova) => trocarFoto(id, nova)} />
            <button type="button" className="botao" onClick={() => { if (removerCena(id)) fechar(); }}><Trash2 size={18} aria-hidden="true" /> Remover</button>
            <button type="button" className="botao cheia" onClick={() => janela.current?.close()}>Pronto</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** A foto inteira com o ponto que o corte sempre preserva: arraste, toque ou use as setas. */
function Enquadrar({ k, imagem }: { k: string; imagem: string }) {
  const { set } = useAno();
  const [x, y] = lerFoco(useCampo(k));
  const mover = (nx: number, ny: number) => {
    const limitar = (n: number) => Math.round(Math.min(100, Math.max(0, n)));
    set(k, `${limitar(nx)} ${limitar(ny)}`);
  };
  const apontar = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mover(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };
  const teclar = (e: KeyboardEvent) => {
    const passo = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (!passo) return;
    e.preventDefault();
    mover(x + passo[0], y + passo[1]);
  };

  return (
    <div className="enquadrar" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); apontar(e); }} onPointerMove={(e) => { if (e.buttons) apontar(e); }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem privada: o otimizador do Next não envia o cookie */}
      <img src={`/imagens/${imagem}`} alt="Foto inteira" draggable={false} />
      <button type="button" className="ponto" style={{ left: `${x}%`, top: `${y}%` }} aria-label="Ponto principal da foto. Use as setas para mover." onKeyDown={teclar} />
    </div>
  );
}
