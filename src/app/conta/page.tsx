import { exigirUsuario } from "@/lib/sessao";
import { demoAtiva, ehContaDemo } from "@/infra/demo";
import { alterarSenhaAction } from "../actions";
import { Botao } from "@/components/ui";
import { Aviso, Campo, Cartao, Titulo, classeCampo } from "@/components/visual";

const ROTULO = { ALUNO: "Aluno", PROFESSOR: "Professor orientador", COORDENACAO: "Coordenação" } as const;

export default async function Conta({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const u = await exigirUsuario();
  const sp = await searchParams;
  const demo = demoAtiva() && ehContaDemo(u.email);
  return (
    <div className="mx-auto max-w-xl">
      <Titulo sub="Seus dados de acesso. A alteração de senha fica registrada na auditoria.">Minha conta</Titulo>
      <Aviso ok={sp.ok} erro={sp.erro} />
      <Cartao className="mb-5">
        <dl className="grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
          <dt className="text-aco">Nome</dt>
          <dd className="font-semibold">{u.nome}</dd>
          <dt className="text-aco">E-mail</dt>
          <dd className="break-all">{u.email}</dd>
          <dt className="text-aco">Perfil</dt>
          <dd>{ROTULO[u.perfil]}</dd>
          {u.matricula && (
            <>
              <dt className="text-aco">Matrícula</dt>
              <dd>{u.matricula}</dd>
            </>
          )}
        </dl>
      </Cartao>

      <Cartao>
        <h2 className="mb-3 text-lg font-extrabold">Alterar senha</h2>
        {demo ? (
          <p className="text-sm text-aco">Esta é uma conta de demonstração: a senha padrão é mantida para o login de um toque. Crie uma conta própria em “Cadastre-se” para testar a troca de senha.</p>
        ) : (
          <form action={alterarSenhaAction} className="space-y-4">
            <Campo rotulo="Senha atual">
              <input name="atual" type="password" required autoComplete="current-password" className={classeCampo} />
            </Campo>
            <Campo rotulo="Nova senha" dica="Mínimo de 6 caracteres.">
              <input name="nova" type="password" required minLength={6} autoComplete="new-password" className={classeCampo} />
            </Campo>
            <Campo rotulo="Confirmar nova senha">
              <input name="confirmacao" type="password" required minLength={6} autoComplete="new-password" className={classeCampo} />
            </Campo>
            <Botao>Salvar nova senha</Botao>
          </form>
        )}
      </Cartao>
    </div>
  );
}
