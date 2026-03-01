import { NAV_ITEMS, WHATSAPP_URL } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <Container className="flex h-20 items-center justify-between gap-4">
        <a href="#hero" className="group flex min-w-0 flex-col">
          <span className="text-lg font-semibold tracking-[-0.02em] text-white transition-colors group-hover:text-white/90">
            Ascenda
          </span>
          <span className="kicker text-[0.58rem] tracking-[0.22em] text-white/65">Consultoria</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Seções principais">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm text-sm font-medium text-white/75 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--glow-violet)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--bg)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <Button href={WHATSAPP_URL} ariaLabel="Falar agora no WhatsApp" className="whitespace-nowrap">
          Falar agora
        </Button>
      </Container>
    </header>
  );
}

