"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { apagarImagem } from "@/app/actions";
import { useSelecao, useStore } from "@/components/store";
import { lerAno } from "./ano";
import { isoLocal, noAno } from "./plano";

const partes = (lista: string) => lista.split(",").filter(Boolean);

/** O ano aberto e as formas de gravar nele. Não assina mudanças: para mostrar dados, use useDados. */
// shortcut: duas abas abertas adicionando itens ao mesmo tempo, vale a última lista salva; passar a linhas no banco se houver uso simultâneo.
// shortcut: remover tira o item da lista e deixa os campos dele no banco; limpar por prefixo se o volume incomodar.
export function useAno() {
  const { ano } = useParams<{ ano: string }>();
  const { get, set } = useStore();
  const [hoje] = useState(() => isoLocal(new Date()));

  const adicionar = (lista: string, prefixo: string, campos: Record<string, string>) => {
    const id = Date.now().toString(36);
    for (const [c, v] of Object.entries(campos)) if (v) set(`${ano}.${prefixo}.${id}.${c}`, v, true);
    set(`${ano}.${lista}`, (l) => [...partes(l), id].join(","), true);
    return id;
  };
  const remover = (lista: string, id: string) => set(`${ano}.${lista}`, (l) => partes(l).filter((i) => i !== id).join(","), true);

  return {
    ano, hoje, set, adicionar, remover,
    /** Pede confirmação, tira a cena do board e apaga a foto. Devolve se removeu. */
    removerCena: (id: string) => {
      if (!confirm("Remover esta cena? A foto é apagada; a meta que saiu dela continua.")) return false;
      const imagem = get(`${ano}.visao.${id}.imagem`);
      remover("visao.ids", id);
      if (imagem) apagarImagem(imagem);
      return true;
    },
    trocarFoto: (id: string, imagem: string) => {
      const antiga = get(`${ano}.visao.${id}.imagem`);
      set(`${ano}.visao.${id}.imagem`, imagem, true);
      set(`${ano}.visao.${id}.foco`, "", true);
      if (antiga) apagarImagem(antiga);
    },
    /** Põe ou tira a área do ano. Lista vazia no banco quer dizer "as sugeridas". */
    ativarArea: (id: string, ativa: boolean) => {
      const outras = lerAno(ano, hoje, get).areas.map((a) => a.id).filter((a) => a !== id);
      set(`${ano}.areas`, (ativa ? [...outras, id] : outras).join(","), true);
    },
    /** Hoje, ou a ponta do ano mais próxima quando se planeja outro ano. */
    referencia: noAno(hoje, ano),
  };
}

/** Só o que a tela mostra: escolha o mínimo, porque ela re-renderiza quando esse recorte muda. */
export function useDados<T>(selecionar: (d: ReturnType<typeof lerAno>) => T): T {
  const { ano } = useParams<{ ano: string }>();
  const [hoje] = useState(() => isoLocal(new Date()));
  return useSelecao((valores) => selecionar(lerAno(ano, hoje, (k) => valores[k] ?? "")));
}
