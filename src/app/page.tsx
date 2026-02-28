export default function Home() {
  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <p className="kicker">CONSULTORIA ASCENDA</p>

        <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-[-0.02em] text-white sm:text-6xl">
          Ascenda: a mão que te ajuda a subir.
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
          Aqui começa a versão premium do site. Se você está vendo esse fundo com glow + grain,
          a Etapa 1 está aplicada corretamente.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="a-card p-6">
            <p className="text-sm font-semibold text-white">Etapa 1</p>
            <p className="mt-2 text-sm text-white/70">
              Paleta + tipografia + camadas de fundo (glow + grain).
            </p>
          </div>

          <div className="a-card-strong p-6">
            <p className="text-sm font-semibold text-white">Próximo</p>
            <p className="mt-2 text-sm text-white/70">
              Etapa 2: Navbar fixa + Favicon + identidade.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}