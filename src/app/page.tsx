import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Capa } from "@/components/capa";
import { getUser } from "@/lib/auth";
import { Azulejo, CapaAnual, ESTAMPAS, cores } from "@/planners/anual/areas";
import { MESES } from "@/planners/anual/plano";
import { latino, leste } from "@/planners/literario";
import "./(app)/anual/anual.css";
import "./inicio.css";

export const metadata: Metadata = {
  title: "Planner: vision board, metas e leituras em cadernos ilustrados",
  description: "Monte o vision board do ano com as suas fotos, transforme cenas em metas e marque os passos da semana. Com dois cadernos de leitura ilustrados.",
};

const contar = (grupos: { books: unknown[] }[]) => grupos.reduce((t, g) => t + g.books.length, 0);
// Exemplo ilustrativo da seção de acompanhamento, com quanto cada mês está cheio.
const MESES_EXEMPLO = [80, 100, 60, 90, 45, 100, 75, 30];

export default function Inicio() {
  return (
    <div className="inicio">
      <header className="inicio-barra">
        <strong>Planner</strong>
        <Suspense fallback={null}><Acesso /></Suspense>
      </header>
      <main>
        <section className="abre">
          <div>
            <p className="categoria">Planner pessoal ilustrado</p>
            <h1>Do vision board à lista de segunda-feira</h1>
            <p>Monte o board do ano com as suas fotos, transforme cada cena em meta e marque os passos da semana. Suas leituras têm cadernos próprios.</p>
            <Link className="botao cheia" href="/criar-conta">Criar meu planner</Link>
          </div>
          <div className="capas" aria-hidden="true">
            <Capa caderno="latino" />
            <CapaAnual ano="2027" />
            <Capa caderno="leste" />
          </div>
        </section>
        <div className="friso" aria-hidden="true">
          {Object.keys(ESTAMPAS).map((e) => <Azulejo key={e} estampa={e} />)}
        </div>

        <section className="faixa">
          <div>
            <h2>Um board com as áreas que você escolher</h2>
            <p>Saúde, casa, dinheiro, ou uma área que só existe na sua vida. Dê o nome, escolha a estampa e encha de fotos.</p>
            <p>Abra uma área por vez para cuidar dela, ou veja o board inteiro montado. As fotos só abrem com a sua conta.</p>
          </div>
          <div className="mostra-board" aria-hidden="true">
            <Peca estampa="lazer" nome="Viagens" />
            <p style={cores("lazer")}>Quinze dias em Lisboa com a minha irmã</p>
            <Peca estampa="saude" nome="Corpo" />
            <Peca estampa="flor" nome="Ateliê" />
            <Peca estampa="casa" nome="Casa" />
            <p style={cores("saude")}>Corro 5 km de manhã cedo</p>
          </div>
        </section>

        <section className="faixa inverte">
          <div>
            <h2>A cena vira meta, e a meta vira passos</h2>
            <p>Escreva na foto como a cena está em dezembro e toque em “Virar meta”. Depois divida em passos e dê um ritmo a cada um: todo dia, 3× por semana, uma vez por mês ou até uma data.</p>
          </div>
          <div className="mostra-plano" style={cores("saude")}>
            <Azulejo estampa="saude" />
            <h3>Corro 5 km de manhã cedo</h3>
            <ul>
              <li>Correr no parque <span>3× por semana</span></li>
              <li>Alongar antes de dormir <span>todo dia</span></li>
              <li>Consulta de rotina <span>até 10/03</span></li>
            </ul>
          </div>
        </section>

        <section className="faixa">
          <div>
            <h2>O ano se preenche mês a mês</h2>
            <p>O que você marca na semana enche o azulejo do mês. Uma linha mostra o ritmo esperado até hoje, e a semana em curso não conta como atraso.</p>
          </div>
          <div className="mostra-meses" style={cores("saude")} role="img" aria-label="Exemplo de panorama: doze azulejos, um por mês, preenchidos de janeiro a agosto">
            {MESES.map((m, i) => (
              <div key={m}>
                <span className="mes"><span style={{ height: `${MESES_EXEMPLO[i] ?? 0}%` }} /></span>
                <small>{m.slice(0, 3)}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="faixa leituras">
          <div>
            <h2>Dois cadernos para quem lê</h2>
            <p>O latino-americano traz {contar(latino.temas)} livros indicados em {latino.temas.length} temas. O do Leste Asiático, {contar(leste.eixos)} em {leste.eixos.length} eixos.</p>
            <p>Você marca o que já leu e escreve suas notas ao lado. Os dois foram baseados nos planners literários da TAG.</p>
          </div>
          <div className="capas" aria-hidden="true">
            <Capa caderno="latino" />
            <Capa caderno="leste" />
          </div>
        </section>

        <section className="fecha">
          <h2>Comece por uma palavra</h2>
          <p>A primeira página do Almanaque pede só a sua palavra do ano. As fotos e as metas você põe quando quiser.</p>
          <Link className="botao" href="/criar-conta">Criar meu planner</Link>
        </section>
      </main>
      <footer className="inicio-pe">
        <a href="https://github.com/felurye/planner">Código aberto no GitHub</a>, sob licença MIT.
      </footer>
    </div>
  );
}

function Peca({ estampa, nome }: { estampa: string; nome: string }) {
  return <div className="peca" style={cores(estampa)}><Azulejo estampa={estampa} /><strong>{nome}</strong></div>;
}

async function Acesso() {
  return (await getUser()) ? <Link href="/painel">Abrir meus planners</Link> : <Link href="/login">Entrar</Link>;
}
