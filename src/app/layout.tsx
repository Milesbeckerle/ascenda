import type { Metadata } from "next";
import { FlameCursor } from "@/components/effects/FlameCursor";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ascenda",
  description: "Ascenda — consultoria estratégica para evolução profissional e pessoal.",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <FlameCursor />
        {children}
      </body>
    </html>
  );
}
