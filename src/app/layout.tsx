import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { usuarioAtual, rotaInicial } from "@/lib/sessao";
import { contarNaoLidas } from "@/services/consultas";
import { sair } from "./actions";
import { Marca, AssinaturaUnifap, LogoUnifap } from "@/components/marca";
import { LinkNav } from "@/components/nav";

export const metadata: Metadata = {
  title: "ProTCC · Acompanhamento de TCC – UNIFAP",
  description: "Sistema web para centralizar, gerenciar e acompanhar o desenvolvimento de Trabalhos de Conclusão de Curso.",
  // Projeto acadêmico com modo demonstração aberto: não deve aparecer em buscadores.
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1c1c21" };

export const dynamic = "force-dynamic";

const ROTULO = { ALUNO: "Aluno", PROFESSOR: "Professor orientador", COORDENACAO: "Coordenação" } as const;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await usuarioAtual();
  const naoLidas = u ? await contarNaoLidas(u.id) : 0;
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Raleway:wght@600;700;800&family=Roboto:wght@400;500;700&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ouro-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-grafite-900">
          Pular para o conteúdo
        </a>
        <div className="border-b border-white/10 bg-[#141418] text-gelo/70">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5">
            <span className="rotulo-mono text-[10px] text-gelo/60">Universidade Federal do Amapá</span>
            <span className="rotulo-mono hidden text-[10px] text-gelo/50 sm:block">Bacharelado em Ciência da Computação</span>
          </div>
        </div>
        <header className="bg-grafite-900 text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3">
            <div className="flex items-center gap-4">
              <a href="https://www2.unifap.br" target="_blank" rel="noopener noreferrer" className="hidden shrink-0 sm:block" title="Site da UNIFAP">
                <LogoUnifap tom="escuro" altura={34} />
              </a>
              <span className="hidden h-9 w-px bg-white/15 sm:block" aria-hidden />
              <Link href={u ? rotaInicial(u.perfil) : "/login"} className="rounded-lg focus-visible:outline-offset-4" aria-label="ProTCC — início">
                <Marca tom="escuro" />
              </Link>
            </div>
            {u && (
              <nav className="flex flex-wrap items-center gap-1 text-sm" aria-label="Principal">
                <LinkNav href={rotaInicial(u.perfil)} exato>
                  Painel
                </LinkNav>
                {u.perfil === "COORDENACAO" && <LinkNav href="/coordenacao/auditoria">Auditoria</LinkNav>}
                <LinkNav href="/notificacoes" aria-label={`Avisos (${naoLidas} não lidos)`}>
                  Avisos
                  {naoLidas > 0 && <span className="ml-1.5 rounded-full bg-ouro-500 px-1.5 py-0.5 text-[11px] font-bold text-grafite-900">{naoLidas}</span>}
                </LinkNav>
                <span className="mx-1 hidden h-6 w-px bg-white/20 sm:block" />
                <Link href="/conta" className="hidden rounded-md px-2 py-1 text-xs text-gelo/90 transition-colors hover:bg-white/10 active:bg-white/15 sm:block" title="Minha conta">
                  {u.nome}
                  <span className="block text-[10px] uppercase tracking-wide text-ouro-500">{ROTULO[u.perfil]}</span>
                </Link>
                <LinkNav className="sm:hidden" href="/conta">
                  Conta
                </LinkNav>
                <form action={sair}>
                  <button className="rounded-md border border-white/25 px-3 py-2 text-xs font-semibold transition hover:border-white/50 hover:bg-white/10 active:scale-95">Sair</button>
                </form>
              </nav>
            )}
          </div>
          <div className="grafismo" aria-hidden />
        </header>
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</main>
        <footer className="mt-10 bg-grafite-900 text-gelo/80">
          <div className="grafismo" aria-hidden />
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between">
            <AssinaturaUnifap tom="escuro" />
            <div className="text-xs leading-relaxed sm:text-right">
              <p className="font-semibold text-white">ProTCC · Acompanhamento de Trabalhos de Conclusão de Curso</p>
              <p>Bacharelado em Ciência da Computação · Universidade Federal do Amapá</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
