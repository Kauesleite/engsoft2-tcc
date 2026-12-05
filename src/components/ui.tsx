"use client";
import { useFormStatus } from "react-dom";

export function Botao({ children, variante = "primario", className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "primario" | "secundario" | "perigo" | "ouro" }) {
  const { pending } = useFormStatus();
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold min-h-11 shadow-sm transition duration-150 ease-out hover:-translate-y-px hover:shadow-md active:translate-y-0 active:scale-[0.98] active:shadow-sm disabled:pointer-events-none disabled:opacity-70";
  const v = {
    primario: "bg-verde-900 text-white hover:bg-verde-700",
    secundario: "bg-white text-verde-900 border border-verde-900/30 hover:bg-verde-50",
    perigo: "bg-white text-alerta-700 border border-alerta-700/40 hover:bg-alerta-100",
    ouro: "bg-ouro-500 text-grafite-900 hover:brightness-95",
  }[variante];
  return (
    <button {...p} disabled={pending || p.disabled} aria-busy={pending || undefined} className={`${base} ${v} ${className}`}>
      {pending && (
        <svg className="size-4 animate-spin" viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      {pending ? "Enviando…" : children}
    </button>
  );
}
