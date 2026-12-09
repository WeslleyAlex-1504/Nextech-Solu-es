# Roadmap atualizado — Inventário de Ativos de TI

**Revisado após implementação e validação do front-end**  
**Base:** roadmap enviado, código atual de `Front-End/` e `Back-End/`, incluindo o commit `a354057` (“Mudando rota de Usuarios delete...”), que está na branch atual.

**Legenda:** `[x]` implementado no código; `[~]` parcial ou ainda sem integração/validação; `[ ]` pendente.

## Situação geral

As pendências do front-end relativas a autenticação/perfis, gestão de usuários e baixa de ativos foram implementadas. O build/type-check e os principais fluxos no mock passaram. Nenhum arquivo do back-end foi alterado.

O aceite integrado ainda depende do back-end: nesta cópia não há migrações executáveis para validar persistência real, e faltam endpoints de manutenção/chamados e estatísticas. A matriz de permissões e alguns contratos também precisam ser acordados com a equipe do back-end.

## Fase 0 — Fundação

- [x] **Tipos de contrato:** `src/types/` contém `User`, `Asset`, `MaintenanceRecord`, `Ticket`, paginação e erros de validação.
- [x] **Cliente HTTP:** Axios, `VITE_API_URL`, header `Accept`, Bearer token e tratamento central de 401/403/422/500.
- [~] **Services tipados:** os services de autenticação, ativos e usuários estão alinhados aos endpoints e campos observados no back. Manutenção/chamados continuam sem endpoints reais; validação completa dos serviços contra banco/API ainda está pendente.
- [x] **Mocks:** adapter selecionável por `VITE_USE_MOCK`.
- [x] **Pinia `authStore`:** token e usuário autenticado são restaurados do armazenamento local, sem depender de `/me`, que não existe no back. Login/logout estão alinhados ao contrato observado.
- [x] **Guards do router:** rotas autenticadas e restritas por perfil são protegidas; tentativa de acesso sem permissão encaminha para a página 403.
- [x] **Layout e menu por perfil:** itens do menu são filtrados pelo perfil; usuário sem permissão não vê “Usuários”.

## Fase 1 — Núcleo do MVP

### Dia 6

- [x] **Login com erro visível:** tela chama o service de autenticação e mostra mensagens de falha.
- [x] **Lista de ativos:** estados de carregamento, erro, vazio e tentativa novamente estão implementados.

### Dia 7

- [~] **Login e proteção de rotas:** sessão restaura o usuário em cache e os guards estão ligados. O fluxo foi exercitado no mock; falta homologação contra API/banco reais. Não há endpoint `/me` no back.
- [~] **Busca, filtros e URL:** debounce, filtros e query string estão no front; o back atende busca/filtros, mas retorna todos os ativos. A paginação é feita localmente, não no servidor como planejado.
- [x] **Proxy local:** `vite.config.ts` encaminha `/api` ao Laravel local e remove o prefixo.

### Dia 8

- [~] **Cadastro/edição e erros 422:** formulários e mapeamento de erros por campo existem e usam os endpoints de ativos. A execução real depende de banco/migrações e contrato alinhados.
- [~] **Detalhe do ativo:** tela existe, mas busca o ativo baixando a coleção inteira; não há endpoint de detalhe no back e a integração real ainda não foi homologada.
- [~] **Baixa lógica no front:** a ação agora atualiza o ativo por `PUT` com `situacao: baixado`, sem chamar DELETE permanente. O fluxo foi validado no mock e o item permanece na listagem SPA com status “Baixado”. Confirmar persistência e compatibilidade em homologação; recarregar a página no mock reinicializa os dados em memória.

### Dia 9

- [ ] **Manutenções:** a tela de detalhe mostra apenas um placeholder. Services/mock existem, mas o back não tem rotas, controller, model ou migrações do recurso.
- [ ] **Chamados/OS:** a tela é placeholder. Services/mock existem, mas o back não tem rotas nem estrutura do recurso.

### Dia 10

- [ ] **Teste manual ponta a ponta:** ainda não há evidência de fluxo login → ativo → manutenção → chamado.

## Fase 2 — Qualidade e segurança

- [~] **Permissões por perfil:** guards, página 403 e filtro do menu estão implementados no front. O fluxo de perfil consulta foi testado: acesso a `/usuarios` foi negado e o item não apareceu no menu. O middleware da API continua sendo a autoridade; revisar a matriz existente no back com a equipe.
- [~] **Feedback e confirmações:** erros locais e diálogo para excluir ativo existem; snackbar global não existe e alguns erros ainda vão para `console`.
- [ ] **Testes de aplicação:** não há testes específicos de domínio no back; os dois testes existentes são exemplos padrão. O front não declara Vitest nem testes e2e.
- [~] **Build e homologação:** `npm run build` (type-check + Vite) passou após as alterações. Continua o aviso de bundle acima de 500 kB; homologação com API/banco reais não foi possível nesta revisão.
- [ ] **Dados reais e aceite interno:** sem evidência no repositório.

## Fase 3 — Implantação

- [ ] **Roteiro Windows/Linux com evidências.**
- [ ] **Manual do usuário com capturas.**
- [ ] **Dashboard e exportação CSV:** dashboard atual é apenas um título; não há endpoint de estatísticas nem exportação.

## Semana 5 — Integração final

- [ ] Participar e registrar os 15 testes obrigatórios com as Equipes 1, 2 e 3.
- [ ] Entregar manual, matriz de perfis e evidências.
- [ ] Preparar e validar o roteiro da demonstração de 01/02.

## Análise do back-end e pendências de integração

### O que já existe

- Login Bearer via Sanctum, logout e recuperação/reset de senha.
- Ativos: listagem com busca/filtros, criação, edição por `codigo` e DELETE.
- Usuários: cadastro, listagem, edição, desativação/reativação e exclusão permanente.
- Middleware de perfil e respostas JSON de erro/validação.

## Parecer sobre o commit do líder

| Mudança no back | Situação correspondente no front | Parecer |
|---|---|---|
| Exclusão de usuário por ID (`DELETE /usuarios/delete/{id}`); `DELETE /usuarios/{id}` alterna ativo/inativo. | Tela de usuários e service estão alinhados a `/usuarios`; oferecem edição, desativação/reativação e exclusão permanente por ID. O usuário atual não pode desativar/excluir a si próprio. | **Implementado no front e validado no mock.** Falta homologar contra API/banco reais. |
| Middleware de verificação de perfil. | Guards protegem rotas, menu é filtrado por perfil e há página 403. O perfil consulta foi impedido de acessar `/usuarios` no teste de navegador. | **Implementado no front para UX.** Autorização efetiva deve continuar no middleware do back; revisar a matriz de permissões entre equipes. |
| CRUD de ativos. | Lista, cadastro, edição e detalhe existem. A baixa usa `PUT` com situação `baixado` em vez de exclusão permanente. | **Fluxo de ativos implementado no front e exercitado no mock.** Lista ainda pagina localmente, detalhe carrega a coleção inteira e a integração persistente real aguarda banco/migrações e homologação. |

### Bloqueios e divergências que precisam ser resolvidos

1. **Banco sem estrutura executável nesta cópia:** `php artisan migrate:status` retornou “Migration table not found”; não há migrações para `ativos`, `usuarios` ou recuperação de senha. Criar/validar migrações e seed de desenvolvimento antes de considerar a API integrada.
2. **Rotas e prefixo:** `route:list` registra as rotas próprias como `ativo`, `login` e `usuarios`, sem `/api`. O proxy local remove `/api`; confirmar e documentar o endereço de produção para que front e servidor usem o mesmo caminho.
3. **Autenticação persistente:** `/me` não aparece nas rotas do back. O front restaura a sessão a partir do token e do usuário em cache para não depender dessa rota; validar a estratégia e a expiração do token em homologação.
4. **Contrato de usuários:** o front foi adaptado a `/usuarios`, aos campos em português e às rotas DELETE por ID observadas. Confirmar os contratos de resposta e erros com a API em execução.
5. **Manutenções, chamados e dashboard:** não há endpoints reais de manutenção, chamados/OS ou totais de ativos; o que existe hoje é contrato/mock no front.
6. **Semântica de baixa:** o front envia `PUT /ativo/{codigo}` com `situacao: baixado` e preserva o registro. Confirmar no back e no banco que esse status é aceito e persiste; o DELETE existente permanece permanente.
7. **Paginação:** o back devolve toda a lista de ativos; implementar paginação e metadados no servidor antes de marcar `v-data-table-server` como concluída.
8. **Perfis:** revisar a matriz: ativos permitem leitura para perfis 1/2/3 e escrita para 2/3; usuários permitem atualização para 1/2/3 e listagem/desativação para 2/3. Isso não corresponde a “usuários só admin” no front/roadmap. O cadastro de usuário também está sem middleware.
9. **Testes do back:** substituir/complementar os exemplos padrão por testes para login, autorização, CRUD de ativos, validação, manutenção e chamados.

## Próximas ações recomendadas

1. Fechar migrações/seed e subir banco limpo; verificar os endpoints com testes de integração.
2. Acordar contrato e prefixo da API entre as equipes (auth `/me`, usuários, paginação, baixa lógica, manutenção e chamados).
3. Implementar os endpoints faltantes e ligar as telas/services que hoje são mock ou placeholder.
4. Alinhar a matriz de perfil entre front e back e confirmar que os endpoints aplicam as mesmas regras.
5. Homologar login/sessão, CRUD de usuários e ativos e baixa lógica contra API/banco; depois produzir roteiro, manual, evidências e demonstração.

## Validação desta revisão

- `php artisan route:list --except-vendor`: confirmou rotas de login, ativos e usuários; não listou `/me`, manutenção, chamados ou estatísticas.
- `php artisan test`: passou, 2 testes/2 assertions, ambos do conjunto padrão.
- `npm run build`: passou após as alterações (type-check + Vite); emitiu aviso de bundle acima de 500 kB.
- `php artisan migrate:status`: não passou porque a tabela de migrações ainda não existe no banco configurado.
- Teste manual no navegador com mock: restauração de sessão após reload; perfil consulta sem item de usuários no menu e redirecionado para 403 ao abrir `/usuarios`; operações de gestão de usuários e baixa de ativo anteriormente exercitadas. A baixa ficou visível como “Baixado” ao navegar pela SPA.
- `git diff --check`: passou; as alterações estão limitadas ao front-end e a este roadmap. Nenhum arquivo em `Back-End/` foi alterado.
