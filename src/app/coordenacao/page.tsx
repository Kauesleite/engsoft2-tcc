import Link from "next/link";
import { exigirUsuario } from "@/lib/sessao";
import { demoAtiva, ehContaDemo } from "@/infra/demo";
import { reiniciarDemoAction } from "../actions";
import { dashboardCoordenacao, DIAS_ALERTA_AVALIACAO, DIAS_ALERTA_PARADO, type FiltroCoord } from "@/services/consultas";
import { Aviso, Cartao, Kpi, Progresso, SecaoTitulo, Selo, Titulo, Vazio, classeCampo } from "@/components/visual";
import { Botao } from "@/components/ui";
import { haQuanto } from "@/lib/formato";

const FILTROS: { id: FiltroCoord; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  { id: "alertas", rotulo: "Com alerta" },
  { id: "aguardando", rotulo: "Aguardando avaliação" },
  { id: "sem-orientador", rotulo: "Sem orientador" },
];
const ROTULO_ALERTA = {
  SEM_ORIENTADOR: ["Sem orientador", "ouro"],
  AGUARDANDO_HA_MUITO: [`Avaliação pendente +${DIAS_ALERTA_AVALIACAO} dias`, "alerta"],
  PARADO: [`Sem movimentação +${DIAS_ALERTA_PARADO} dias`, "alerta"],
} as const;

export default async function PainelCoordenacao({ searchParams }: { searchParams: Promise<{ filtro?: string; q?: string; ok?: string; erro?: string }> }) {
  const usuario = await exigirUsuario("COORDENACAO");
  const sp = await searchParams;
  const filtro = (FILTROS.find((f) => f.id === sp.filtro)?.id ?? "todos") as FiltroCoord;
  const busca = (sp.q ?? "").slice(0, 80);
  const d = await dashboardCoordenacao(filtro, busca);
  const link = (f: string, comBusca = true) => {
    const p = new URLSearchParams();
    if (f !== "todos") p.set("filtro", f);
    if (comBusca && busca) p.set("q", busca);
    return p.size ? `/coordenacao?${p}` : "/coordenacao";
  };
  const totalEtapas = d.etapas.aprovadas + d.etapas.aguardando + d.etapas.alteracoes + d.etapas.pendentes || 1;
  const barras = [
    ["Aprovadas", d.etapas.aprovadas, "bg-verde-700"],
    ["Aguardando avaliação", d.etapas.aguardando, "bg-ouro-500"],
    ["Alterações solicitadas", d.etapas.alteracoes, "bg-alerta-700"],
    ["Pendentes", d.etapas.pendentes, "bg-aco"],
  ] as const;

  return (
    <>
      <Titulo sub="Visão geral dos TCCs do curso de Ciência da Computação.">Painel da coordenação</Titulo>
      <Aviso ok={sp.ok} erro={sp.erro} />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Kpi valor={d.kpis.tccs} rotulo="TCCs em andamento" />
        <Kpi valor={`${d.kpis.progressoMedio}%`} rotulo="Progresso médio" tom="verde" />
        <Kpi valor={d.kpis.aguardando} rotulo="Etapas aguardando avaliação" tom={d.kpis.aguardando ? "ouro" : "neutro"} href="/coordenacao?filtro=aguardando" />
        <Kpi valor={d.kpis.semOrientador} rotulo="Sem orientador ativo" tom={d.kpis.semOrientador ? "ouro" : "neutro"} href="/coordenacao?filtro=sem-orientador" />
        <div className="col-span-2 lg:col-span-1">
          <Kpi valor={d.kpis.comAlerta} rotulo="TCCs com alerta" tom={d.kpis.comAlerta ? "alerta" : "neutro"} href="/coordenacao?filtro=alertas" />
        </div>
      </div>

      <Cartao className="mb-6">
        <p className="rotulo-mono mb-3 text-aco">Situação de todas as etapas</p>
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-gelo" role="img" aria-label="Distribuição das situações das etapas">
          {barras.map(([n, v, c]) => (
            <div key={n} className={c} style={{ width: `${(v / totalEtapas) * 100}%` }} title={`${n}: ${v}`} />
          ))}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-4">
          {barras.map(([n, v, c]) => (
            <li key={n} className="flex items-center gap-2">
              <span className={`size-3 rounded-sm ${c}`} />
              <span>{n}: <strong>{v}</strong></span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-aco">Alertas são indicadores de acompanhamento (o sistema ainda não tem prazos por etapa).</p>
      </Cartao>

      <SecaoTitulo contagem={d.linhas.length}>TCCs</SecaoTitulo>
      <form method="get" role="search" aria-label="Buscar TCC" className="mb-3 flex flex-wrap gap-2">
        {filtro !== "todos" && <input type="hidden" name="filtro" value={filtro} />}
        <label className="min-w-0 flex-1 basis-60">
          <span className="sr-only">Buscar por título, aluno ou orientador</span>
          <input name="q" defaultValue={busca} maxLength={80} placeholder="Buscar por título, aluno ou orientador" className={classeCampo} />
        </label>
        <button className="min-h-11 rounded-lg bg-verde-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-verde-700">Buscar</button>
        {busca && (
          <Link href={link(filtro, false)} className="inline-flex min-h-11 items-center rounded-lg border border-gelo bg-white px-4 text-sm font-semibold text-grafite-700 hover:border-verde-700">
            Limpar busca
          </Link>
        )}
      </form>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtros">
        {FILTROS.map((f) => (
          <Link
            key={f.id}
            href={link(f.id)}
            className={`min-h-10 rounded-full border px-4 py-2 text-sm font-semibold ${filtro === f.id ? "border-verde-900 bg-verde-900 text-white" : "border-gelo bg-white text-grafite-700 hover:border-verde-700"}`}
          >
            {f.rotulo}
          </Link>
        ))}
      </div>

      {d.linhas.length === 0 ? (
        <Vazio>{busca ? `Nenhum TCC encontrado para “${busca}”.` : "Nenhum TCC neste filtro."}</Vazio>
      ) : (
        <ul className="space-y-3">
          {d.linhas.map((l) => (
            <li key={l.id}>
              <Cartao className="grid gap-4 md:grid-cols-[1.6fr_1fr_1fr] md:items-center">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap gap-1.5">
                    <Selo tom="verde">{l.modalidade === "DUPLA" ? "Dupla" : "Individual"}</Selo>
                    {l.alertas.map((a) => (
                      <Selo key={a} tom={ROTULO_ALERTA[a][1]}>
                        {ROTULO_ALERTA[a][0]}
                      </Selo>
                    ))}
                  </div>
                  <Link href={`/tcc/${l.id}`} className="font-bold leading-snug text-grafite-900 hover:underline">
                    {l.titulo}
                  </Link>
                </div>
                <div className="text-sm">
                  <p className="text-xs text-aco">Alunos</p>
                  <p>{l.integrantes.map((i) => i.nome).join(" e ")}</p>
                  <p className="mt-1.5 text-xs text-aco">Orientador(a)</p>
                  <p>{l.orientadorNome ?? <em className="text-aco">não definido</em>}</p>
                </div>
                <div>
                  <Progresso aprovadas={l.aprovadas} total={l.total} percentual={l.percentual} />
                  <p className="mt-2 text-xs text-aco">
                    {l.aguardando} aguardando · {l.alteracoes} c/ alterações · {l.pendentes} pendentes
                  </p>
                  <p className="text-xs text-aco">Última movimentação {haQuanto(l.ultimaMovimentacao)}</p>
                </div>
              </Cartao>
            </li>
          ))}
        </ul>
      )}
    
      {demoAtiva() && ehContaDemo(usuario.email) && (
        <Cartao className="mt-8 border-ouro-500/50 bg-ouro-100/40">
          <p className="rotulo-mono text-ouro-700">Modo demonstração</p>
          <p className="mt-1 text-sm">
            Depois de testar, restaure os dados de exemplo (as datas voltam a ser relativas a hoje). Isto apaga <strong>tudo</strong> o que foi criado no sistema, inclusive contas novas.
          </p>
          <form action={reiniciarDemoAction} className="mt-3 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="confirmar" className="size-4 accent-verde-900" />
              Entendo que os dados atuais serão apagados
            </label>
            <Botao variante="perigo">Restaurar dados de exemplo</Botao>
          </form>
        </Cartao>
      )}
    </>
  );
}
