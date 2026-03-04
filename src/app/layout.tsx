import type { Metadata } from "next";
import { FlameIndexProvider } from "@/components/flame/FlameIndexProvider";
import CursorTrailCanvas from "@/components/ui/CursorTrailCanvas";
import FlameCursor from "@/components/ui/FlameCursor";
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
        <FlameIndexProvider>
          <CursorTrailCanvas />
          <FlameCursor />
          {children}
        </FlameIndexProvider>
      </body>
    </html>
  );
}
