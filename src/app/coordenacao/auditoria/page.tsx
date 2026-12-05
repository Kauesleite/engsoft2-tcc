import Link from "next/link";
import { exigirUsuario } from "@/lib/sessao";
import { consultarAuditoria } from "@/services/consultas";
import { Cartao, Selo, Titulo, Vazio, classeCampo } from "@/components/visual";
import { dataHora, ROTULO_ACAO } from "@/lib/formato";

const PASSO = 100;

export default async function Auditoria({ searchParams }: { searchParams: Promise<{ acao?: string; q?: string; limite?: string }> }) {
  await exigirUsuario("COORDENACAO");
  const sp = await searchParams;
  const acao = sp.acao && ROTULO_ACAO[sp.acao] ? sp.acao : "";
  const q = (sp.q ?? "").slice(0, 80);
  const limite = Math.min(Math.max(Number(sp.limite) || PASSO, PASSO), 1000);
  const { itens, temMais } = await consultarAuditoria({ limite, acao, busca: q });
  const params = (extra: Record<string, string>) => new URLSearchParams({ ...(acao && { acao }), ...(q && { q }), ...extra }).toString();
  return (
    <>
      <Titulo sub="Cada ação crítica registra quem, quando e o quê. Os registros são imutáveis: o banco recusa alteração e exclusão.">Registro de auditoria</Titulo>

      <form method="get" className="mb-5 grid gap-3 rounded-xl border border-gelo bg-white p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" role="search" aria-label="Filtrar auditoria">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-grafite-800">Tipo de ação</span>
          <select name="acao" defaultValue={acao} className={classeCampo}>
            <option value="">Todas</option>
            {Object.entries(ROTULO_ACAO).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-grafite-800">Pessoa, TCC ou detalhe</span>
          <input name="q" defaultValue={q} maxLength={80} placeholder="ex.: Rafael, rotas, versão 2" className={classeCampo} />
        </label>
        <div className="flex gap-2">
          <button className="min-h-11 rounded-lg bg-verde-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-verde-700">Filtrar</button>
          {(acao || q) && (
            <Link href="/coordenacao/auditoria" className="inline-flex min-h-11 items-center rounded-lg border border-gelo px-4 text-sm font-semibold text-grafite-700 hover:border-verde-700">
              Limpar
            </Link>
          )}
        </div>
      </form>

      {itens.length === 0 ? (
        <Vazio>Nenhum registro encontrado para este filtro.</Vazio>
      ) : (
        <>
          <p className="mb-3 text-xs text-aco" aria-live="polite">
            Mostrando {itens.length} registro{itens.length === 1 ? "" : "s"}, do mais recente ao mais antigo.
          </p>
          <ul className="space-y-2">
            {itens.map((l: any) => (
              <li key={l.id}>
                <Cartao className="!p-3 sm:!p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Selo tom={/APROV/.test(l.acao) ? "verde" : /ALTER|RECUSA/.test(l.acao) ? "alerta" : "azul"}>{ROTULO_ACAO[l.acao] ?? l.acao}</Selo>
                    <span className="font-mono text-xs text-aco">{dataHora(l.criado_em)}</span>
                  </div>
                  <p className="mt-1.5 text-sm">
                    <strong>{l.usuario_nome}</strong>
                    {l.detalhes && <span className="text-grafite-700"> · {l.detalhes}</span>}
                  </p>
                  {l.tcc_id && (
                    <Link href={`/tcc/${l.tcc_id}`} className="text-xs text-verde-700 underline">
                      {l.tcc_titulo}
                    </Link>
                  )}
                </Cartao>
              </li>
            ))}
          </ul>
          {temMais && (
            <p className="mt-4 text-center">
              <Link href={`/coordenacao/auditoria?${params({ limite: String(limite + PASSO) })}`} className="inline-flex min-h-11 items-center rounded-lg border border-verde-900/30 bg-white px-5 text-sm font-semibold text-verde-900 hover:bg-verde-50">
                Carregar mais {PASSO}
              </Link>
            </p>
          )}
        </>
      )}
    </>
  );
}
