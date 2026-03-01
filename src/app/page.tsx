import { Navbar } from "@/components/sections/Navbar";
import { Container } from "@/components/ui/Container";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-16">
        <Container className="space-y-6 sm:space-y-8">
          <section id="hero" className="a-card-strong p-8 sm:p-10">
            <p className="kicker">Ascenda Premium</p>
            <h1 className="h1-cinema mt-4 text-4xl font-semibold leading-tight text-white sm:text-6xl">
              Consultoria estratégica para transformar carreira e vida.
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/75 sm:text-lg">
              A Ascenda combina direção prática e execução disciplinada para criar evolução profissional,
              emocional e financeira com clareza.
            </p>
          </section>

          <section id="passagem" className="a-card p-7 sm:p-8">
            <p className="kicker">Passagem</p>
            <h2 className="h2-cinema mt-3 text-2xl font-semibold text-white sm:text-3xl">Da intenção à decisão</h2>
            <p className="mt-3 text-white/72">
              Estruturamos seu ponto de partida, seus bloqueios e os próximos movimentos para uma virada
              consistente.
            </p>
          </section>

          <section id="servicos" className="a-card p-7 sm:p-8">
            <p className="kicker">Serviços</p>
            <h2 className="h2-cinema mt-3 text-2xl font-semibold text-white sm:text-3xl">Mapeamento e execução</h2>
            <p className="mt-3 text-white/72">
              Diagnóstico estratégico, plano de ação, acompanhamento e ajustes contínuos com foco em resultado.
            </p>
          </section>

          <section id="comunidade" className="a-card p-7 sm:p-8">
            <p className="kicker">Comunidade</p>
            <h2 className="h2-cinema mt-3 text-2xl font-semibold text-white sm:text-3xl">Rede de crescimento</h2>
            <p className="mt-3 text-white/72">
              Um ambiente de troca com pessoas em movimento, mantendo ritmo, consistência e visão de longo prazo.
            </p>
          </section>

          <section id="contato" className="a-card p-7 sm:p-8">
            <p className="kicker">Contato</p>
            <h2 className="h2-cinema mt-3 text-2xl font-semibold text-white sm:text-3xl">Vamos ascender juntos</h2>
            <p className="mt-3 text-white/72">
              Clique em &quot;Falar agora&quot; na barra superior para iniciar no WhatsApp e receber a orientação inicial.
            </p>
          </section>
        </Container>
      </main>
    </>
  );
}

