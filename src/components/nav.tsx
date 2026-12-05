"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Link do menu com estado ativo (página atual) e resposta ao toque. */
export function LinkNav({ href, children, className = "", exato = false, ...p }: React.ComponentProps<typeof Link> & { exato?: boolean }) {
  const caminho = usePathname();
  const alvo = typeof href === "string" ? href : href.pathname ?? "";
  const ativo = exato ? caminho === alvo : caminho === alvo || caminho.startsWith(alvo + "/");
  return (
    <Link
      href={href}
      aria-current={ativo ? "page" : undefined}
      className={`link-nav relative rounded-md px-3 py-2 transition-colors duration-150 hover:bg-white/10 active:bg-white/15 ${ativo ? "bg-white/10 text-white" : "text-gelo/90"} ${className}`}
      {...p}
    >
      {children}
      {ativo && <span className="absolute inset-x-3 -bottom-[3px] h-[3px] rounded-full bg-ouro-500" aria-hidden />}
    </Link>
  );
}
