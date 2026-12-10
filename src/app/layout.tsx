import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

/* Aplica o tema salvo (ou o do sistema) antes da primeira pintura, evitando flash de tema claro. */
const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("gc-tema");if(t==="escuro"||(t!=="claro"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark");}catch(e){}})();`;

export const metadata: Metadata = {
  title: { default: "Gestor de Cobrança · Tri Telecom", template: "%s · Gestor de Cobrança" },
  description: "Negociação de faturas em atraso da Tri Telecom",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full bg-canvas antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
