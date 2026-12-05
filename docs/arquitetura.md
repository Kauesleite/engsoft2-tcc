# ProTCC · Arquitetura (Eixo 5)

Resumo para a apresentação. As mesmas ideias estão nos slides do seminário; o sistema em si não mostra códigos da disciplina.

## 1. Componentes (monólito modular em camadas, ADR-02)

```mermaid
flowchart TB
  subgraph UI["Interface (Next.js · src/app)"]
    P[Páginas] --- A[Server Actions] --- S[Sessão e perfis]
  end
  subgraph SV["Serviços (src/services) — orquestram"]
    SUB[Submissão UC05] --- AV[Avaliação UC06] --- VI[Vínculos UC02-04] --- CO[Consultas UC07-10] --- US[Usuários]
  end
  subgraph DM["Domínio (src/domain) — TypeScript puro"]
    TCC --- Etapa --- Entrega --- RP[[RepositorioTCC · porta]]
  end
  subgraph IN["Adaptadores (src/infra)"]
    RPG[Repositório Postgres · só insere] --- NOT[Notificação: sistema + e-mail simulado]
  end
  DB[(PostgreSQL · gatilhos de imutabilidade)]
  UI --> SV --> DM
  RPG -. implementa .-> RP
  SV --> RPG --> DB
  SV -. eventos .-> NOT
```

Regra de dependência: tudo aponta para o domínio. O teste `tests/arquitetura.test.ts` falha se o domínio importar infraestrutura, serviços, Next.js, React ou o driver do banco.

## 2. Implantação

```mermaid
flowchart LR
  N[Navegador: aluno, professor, coordenação] -->|HTTPS| V[Vercel · Next.js serverless]
  V -->|TLS · DATABASE_URL| D[(Neon · PostgreSQL)]
  G[GitHub · repositório] -->|push = novo deploy| V
```

## 3. Cenários de qualidade e evidências

| Atributo | Cenário | Decisão que o sustenta | Evidência |
|---|---|---|---|
| RNF06 Integridade | Uma nova versão nunca apaga a anterior | ADR-01: objeto imutável, repositório só insere, gatilhos no banco | Testes de UPDATE/DELETE recusados (inclusive após restaurar a demonstração) |
| RNF05 Auditoria | Toda ação crítica registra quem, quando e o quê | Registro na mesma transação da ação | Tela de auditoria com filtros; testes por ação, inclusive troca de senha sem vazar senha |
| RNF03 Desempenho | Painéis em até 3 s em 95% das requisições | Agregação em SQL, sem N+1 | **Medido em produção** (abaixo) |
| RNF04 Usabilidade | Sem rolagem horizontal em celular | Layout mobile-first; alvos de 44 px | Verificação automatizada a 360 px em 8 telas: nenhuma com rolagem horizontal |
| RNF01/02 Segurança | Acesso por perfil e por TCC | Sessão assinada, verificação em cada ação, bcrypt, cabeçalhos HTTP, lista de tipos de arquivo | Testes de acesso e de validação de arquivo |
| Modificabilidade | Trocar o canal de aviso sem tocar no núcleo | D07: canais plugáveis por evento | Teste: falha no canal não desfaz a submissão |

### Medição do RNF03 (produção, 20 requisições por tela, mesma sessão, 05/12/2026)

| Tela | Mediana | p95 | Máximo | ≤ 3 s |
|---|---|---|---|---|
| `/coordenacao` | 218 ms | 466 ms | 765 ms | 20/20 |
| `/coordenacao?filtro=alertas` | 208 ms | 316 ms | 325 ms | 20/20 |
| `/coordenacao/auditoria` | 221 ms | 319 ms | 328 ms | 20/20 |
| página de arquitetura (removida depois da medição) | 308 ms | 326 ms | 423 ms | 20/20 |

Tempo medido do navegador até receber o HTML completo, já com a aplicação aquecida. A primeira requisição após um período sem uso (partida a frio da Vercel e da Neon) pode levar alguns segundos; é um limite conhecido do plano gratuito (ADR-03).
