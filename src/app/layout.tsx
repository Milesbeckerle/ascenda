import "./globals.css";

export const metadata = {
  title: "Ascenda",
  description: "Consultoria para crescer profissionalmente, emocionalmente e financeiramente.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}