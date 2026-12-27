import type { Metadata } from "next";
import { FileText, Folder, Images } from "lucide-react";
import Link from "next/link";
import { Cover } from "@/components/cover";
import { Logo } from "@/components/logo";
import { StartButton } from "@/components/start";
import { Tile, YearlyCover, PATTERNS, areaColors } from "@/planners/anual/areas";
import { MONTHS } from "@/planners/anual/plan";
import { latino, leste } from "@/planners/literario";
import "./(app)/anual/anual.css";
import "./home.css";

export const metadata: Metadata = {
  title: "Planner: vision board, metas e leituras em cadernos ilustrados",
  description: "Monte o vision board do ano com as suas fotos, transforme cenas em metas e marque os passos da semana. Tudo fica em uma pasta do seu computador.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Planner",
    images: [{ url: "/share.png", width: 1200, height: 630, alt: "As capas do planner anual e dos cadernos de leitura do Planner" }],
  },
  twitter: { card: "summary_large_image" },
};

const countBooks = (groups: { books: unknown[] }[]) => groups.reduce((t, g) => t + g.books.length, 0);
// Exemplo ilustrativo da seção de acompanhamento, com quanto cada mês está cheio.
const SAMPLE_MONTHS = [80, 100, 60, 90, 45, 100, 75, 30];

export default function Home() {
  return (
    <div className="home">
      <header className="home-bar">
        <Logo />
        <nav><a href="#how-it-works">Como funciona</a><Link href="/painel">Abrir meus planners</Link></nav>
      </header>
      <main>
        <section className="hero">
          <div>
            <p className="category">Planner pessoal ilustrado</p>
            <h1>Do vision board à lista de segunda-feira</h1>
            <p>Monte o board do ano com as suas fotos, transforme cada cena em meta e marque os passos da semana. Suas leituras têm cadernos próprios.</p>
            <StartButton className="button solid" />
            <p className="requirement">Sem cadastro. Funciona no Chrome e no Edge, no computador.</p>
          </div>
          <div className="covers" aria-hidden="true">
            <Cover notebook="latino" />
            <YearlyCover year="2027" />
            <Cover notebook="leste" />
          </div>
        </section>
        <div className="frieze" aria-hidden="true">
          {Object.keys(PATTERNS).map((e) => <Tile key={e} pattern={e} />)}
        </div>

        <section className="band">
          <div>
            <h2>Um board com as áreas que você escolher</h2>
            <p>Saúde, casa, dinheiro, ou uma área que só existe na sua vida. Dê o nome, escolha a estampa e encha de fotos.</p>
            <p>Abra uma área por vez para cuidar dela, ou veja o board inteiro montado. As fotos ficam na pasta que você escolher, no seu computador.</p>
          </div>
          <div className="demo-board" aria-hidden="true">
            <Piece pattern="lazer" name="Viagens" />
            <p style={areaColors("lazer")}>Quinze dias em Lisboa com a minha irmã</p>
            <Piece pattern="saude" name="Corpo" />
            <Piece pattern="flor" name="Ateliê" />
            <Piece pattern="casa" name="Casa" />
            <p style={areaColors("saude")}>Corro 5 km de manhã cedo</p>
          </div>
        </section>

        <section className="band reversed">
          <div>
            <h2>A cena vira meta, e a meta vira passos</h2>
            <p>Escreva na foto como a cena está em dezembro e toque em “Virar meta”. Depois divida em passos e dê um ritmo a cada um: todo dia, 3× por semana, uma vez por mês ou até uma data.</p>
          </div>
          <div className="demo-plan" style={areaColors("saude")}>
            <Tile pattern="saude" />
            <h3>Corro 5 km de manhã cedo</h3>
            <ul>
              <li>Correr no parque <span>3× por semana</span></li>
              <li>Alongar antes de dormir <span>todo dia</span></li>
              <li>Consulta de rotina <span>até 10/03</span></li>
            </ul>
          </div>
        </section>

        <section className="band">
          <div>
            <h2>O ano se preenche mês a mês</h2>
            <p>O que você marca na semana enche o azulejo do mês. Uma linha mostra o ritmo esperado até hoje, e a semana em curso não conta como atraso.</p>
          </div>
          <div className="demo-months" style={areaColors("saude")} role="img" aria-label="Exemplo de panorama: doze azulejos, um por mês, preenchidos de janeiro a agosto">
            {MONTHS.map((m, i) => (
              <div key={m}>
                <span className="month"><span style={{ height: `${SAMPLE_MONTHS[i] ?? 0}%` }} /></span>
                <small>{m.slice(0, 3)}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="band readings">
          <div>
            <h2>Dois cadernos para quem lê</h2>
            <p>O latino-americano traz {countBooks(latino.themes)} livros indicados em {latino.themes.length} temas. O do Leste Asiático, {countBooks(leste.themes)} em {leste.themes.length} temas.</p>
            <p>Você marca o que já leu e escreve suas notas ao lado. Os dois foram baseados nos planners literários da TAG.</p>
          </div>
          <div className="covers" aria-hidden="true">
            <Cover notebook="latino" />
            <Cover notebook="leste" />
          </div>
        </section>

        <section className="band reversed">
          <div>
            <h2>O que você sonha para o ano é assunto seu</h2>
            <p>Um planner junta o dinheiro que falta, o hábito que você quer largar, a foto da sua família. Achamos que isso deve ficar com quem escreveu.</p>
            <p>Por isso o Planner não tem conta. O site entrega as páginas, e o seu navegador grava direto na sua pasta. O que você escreve não chega até nós.</p>
            <p>Se um dia você deixar de usar o site, a pasta continua sua. Sem senha, as fotos são JPG comuns e o texto abre em qualquer editor. O <a href="https://github.com/felurye/planner">código é aberto</a>, para quem quiser conferir ou rodar a própria cópia.</p>
          </div>
          <div className="demo-folder" role="img" aria-label="Exemplo da pasta: um arquivo planner.json e uma pasta de fotos">
            <strong><Folder size={26} aria-hidden="true" /> Meu planner</strong>
            <ul>
              <li><FileText size={22} aria-hidden="true" /> planner.json <span>metas, notas e semanas</span></li>
              <li><Images size={22} aria-hidden="true" /> fotos <span>as imagens do board</span></li>
            </ul>
          </div>
        </section>

        <section className="how" id="how-it-works">
          <h2>Como funciona</h2>
          <ol>
            <li>
              <h3>Escolha uma pasta</h3>
              <p>Abra o Planner no Chrome ou no Edge e aponte uma pasta do computador. Na próxima visita ele já sabe qual é, e o navegador pode pedir sua permissão de novo.</p>
            </li>
            <li>
              <h3>Escreva e ponha suas fotos</h3>
              <p>O Planner grava na pasta enquanto você usa. Um aviso no canto da tela diz quando está tudo salvo.</p>
            </li>
            <li>
              <h3>Ponha uma senha, se quiser</h3>
              <p>Em “Meus dados”, uma senha cifra o texto e as fotos. Anote em lugar seguro: se você esquecer, ninguém consegue recuperar, nem nós.</p>
            </li>
            <li>
              <h3>Abra em outro computador</h3>
              <p>Deixe a pasta dentro do Dropbox, do Google Drive ou do OneDrive instalado no computador. No outro, abra o Planner e escolha a mesma pasta. No celular ainda não funciona.</p>
            </li>
          </ol>
        </section>

        <section className="closing">
          <h2>Comece por uma palavra</h2>
          <p>A primeira página do planner anual pede só a sua palavra do ano. As fotos e as metas você põe quando quiser.</p>
          <StartButton className="button" />
        </section>
      </main>
      <footer className="home-footer">
        <a href="https://github.com/felurye/planner">Código aberto no GitHub</a>, sob licença MIT.
      </footer>
    </div>
  );
}

function Piece({ pattern, name }: { pattern: string; name: string }) {
  return <div className="piece" style={areaColors(pattern)}><Tile pattern={pattern} /><strong>{name}</strong></div>;
}
