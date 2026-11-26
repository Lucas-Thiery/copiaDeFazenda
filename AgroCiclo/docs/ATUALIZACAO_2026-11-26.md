# Atualização do AgroCiclo — 26/11/2026

## Estado da entrega

Revisão de fontes, **não homologada**. O projeto executável continua em `AgroCiclo/`. A especificação e as fichas da Parte I orientaram os ajustes; as cópias da raiz e `gestaofazenda/` não foram usadas para implementar o produto. Os relatórios anteriores descrevem a versão anterior e não são evidência desta atualização.

### Mudanças

- Substituição dos 29 formulários de envio cancelado por formulários ligados às APIs existentes; 38 formulários declarativos no total, incluindo ações adicionais. Mantida a estrutura HTML/CSS, com ajuste dos campos aos DTOs. Mensagens de erro, seleção de registros, reenvio com mesma chave durante a tentativa e consultas de resultado.
- Inclusão de páginas para produção pecuária, transferência de animal, evolução do peso, auditoria e exclusão de referências; calendário sanitário ligado aos endpoints existentes. Correção dos links, contexto de fazenda, cabeçalho e restrições de páginas por perfil.
- Paginação de fazendas, opções mínimas autorizadas para seletores e cadastro de conta com e-mail e múltiplas fazendas; preservação da leitura dos logins legados.
- V6: fila persistente para relatórios, arquivos e encaminhamento de resumo de alertas. Trabalhador no monólito, identificação por pedido, estados, revalidação do acesso e armazenamento do resultado. Trabalhos interrompidos em execução são marcados como falha após uma hora, sem reenvio automático de SMTP. V7: origem de venda e produto vinculados à produção real, aviso prévio e revalidação na gravação. Campos históricos novos são nulos, sem preencher com dados inventados.
- V1–V5 preservadas; JAR antigo, arquivos de build, .env local e logs/resultados brutos de testes anteriores removidos do pacote.

### Verificação efetivamente realizada

- `python3 scripts/verificar_front.py`: 69 HTML, 38 formulários declarativos, 9 scripts; nenhuma referência local ausente em href/src; `node --check` aprovado em todos os nove scripts.
- `./mvnw -v` e `./mvnw clean verify`: falharam antes da compilação, porque o wrapper não conseguiu obter a distribuição Maven 3.9.11 de repo.maven.apache.org. Java 21 disponível; Maven local, PostgreSQL e Docker indisponíveis neste ambiente. Nenhum teste Java novo ou antigo foi executado nesta revisão. Não houve validação de migrations em banco novo/atualizado, navegador, SMTP local ou execução empacotada.
- Verificação de integridade do ZIP e comparação das migrations V1–V5 com a entrada feitas na geração do pacote.

### Pendências e limites da implementação

- A associação tela/DTO/rota foi revista nos fontes, mas a execução integral das 53 fichas e todos os caminhos de erro, isolamento, concorrência, histórico, deduplicação por referência de negócio e persistência ainda precisa de testes reais. Não se declara conformidade integral.
- Reenvio persistente no autocadastro e primeira fazenda, inclusive quando a resposta se perde antes de existir contexto, não foi concluído. Revalidar os demais fluxos de criação, desativação e autorização em sessão aberta.
- A exclusão oferece os sete tipos de referência com rotas existentes e confirmação; a verificação completa de elegibilidade/histórico depende das regras dos serviços e ainda precisa de testes. Não foi comprovado que todas as entidades elegíveis da ficha estão cobertas.
- A fila está integrada às telas de relatórios e alertas; contratos síncronos anteriores continuam disponíveis, inclusive o endpoint legado de envio. A recuperação marca execução interrompida como falha, sem retomada automática de trabalho em execução; validar concorrência e reinício. A integração de todos os caminhos de exportação e os filtros/valores exportados não foi comprovada.
- A venda usa uma origem de produção por lançamento; a adaptação de vencimento e de todos os formatos de exportação financeira ainda deve ser revisada. Parâmetros técnicos de cultura, defensivos, sanidade e carência exigem conteúdo aprovado; não foram inventadas recomendações.
- Não foram aferidos RNF01 (desempenho), RNF05 (dispositivos/navegadores), RNF06 (SUS), RNF14 (vulnerabilidades), RNF17 (proporção de regras testadas), nem restauração, piloto, HTTPS em produção, retenção ou termos institucionais. Layout contábil permanece dependente de definição. A matriz de requisitos antiga não deve ser interpretada como validação desta revisão.
- Antes de usar dados reais: compilar, executar testes, verificar migrações em cópia de teste, percorrer jornadas e conferir regras de cada ficha. Não foi realizada implantação externa.

## Índice de revisão por caso de uso

Status indica alteração no fonte, não aprovação funcional. UC31 permanece reservado.

| UC | Caso de uso | Estado desta revisão |
|---|---|---|
| UC01 | Registrar Aplicação | Formulário conectado no fonte; não executado |
| UC02 | Cadastrar Talhão | Integração existente preservada/revista; não retestada |
| UC03 | Registrar Ciclo de Cultivo | Formulário conectado no fonte; não executado |
| UC04 | Cadastrar Animal | Integração existente preservada/revista; não retestada |
| UC05 | Cadastrar Maquinário | Formulário conectado no fonte; não executado |
| UC06 | Registrar Execução de Manutenção | Formulário conectado no fonte; não executado |
| UC07 | Atribuir Tarefa de Campo | Formulário conectado no fonte; não executado |
| UC08 | Gerar Relatório de Custos | Fluxo de consulta/fila revisado; não executado |
| UC09 | Realizar Login | Integração existente preservada/revista; não retestada |
| UC10 | Registrar Aplicação Sanitária | Formulário conectado no fonte; não executado |
| UC11 | Cadastrar Lote de Animais | Integração existente preservada/revista; não retestada |
| UC12 | Cadastrar Fornecedor | Formulário conectado no fonte; não executado |
| UC13 | Registrar Execução de Atividade | Formulário conectado no fonte; não executado |
| UC14 | Registrar Receita | Formulário conectado no fonte; não executado |
| UC15 | Apurar Custos da Safra | Formulário conectado no fonte; não executado |
| UC16 | Cadastrar Propriedade | Integração existente preservada/revista; não retestada |
| UC17 | Cadastrar Cargo | Integração existente preservada/revista; não retestada |
| UC18 | Cadastrar Funcionário | Integração existente preservada/revista; não retestada |
| UC19 | Registrar Abastecimento | Formulário conectado no fonte; não executado |
| UC20 | Cadastrar Item de Estoque | Formulário conectado no fonte; não executado |
| UC21 | Controlar Acesso por Perfil | Restrições de página e perfil revisadas; não testadas |
| UC22 | Registrar Produção da Colheita | Formulário conectado no fonte; não executado |
| UC23 | Cadastrar Usuário | Integração existente preservada/revista; não retestada |
| UC24 | Agendar Ação Sanitária | Formulário conectado no fonte; não executado |
| UC25 | Planejar Manutenção Preventiva | Formulário conectado no fonte; não executado |
| UC26 | Registrar Movimentação de Pastagem | Formulário conectado no fonte; não executado |
| UC27 | Registrar Compra | Formulário conectado no fonte; não executado |
| UC28 | Registrar Despesa | Formulário conectado no fonte; não executado |
| UC29 | Apurar Custos do Lote | Formulário conectado no fonte; não executado |
| UC30 | Gerar Relatório de Produtividade | Fluxo de consulta/fila revisado; não executado |
| UC32 | Registrar Pesagem | Formulário conectado no fonte; não executado |
| UC33 | Registrar Produção Pecuária | Tela/ação acrescentada; não executada |
| UC34 | Planejar Safra | Formulário conectado no fonte; não executado |
| UC35 | Consultar Estoque | Formulário conectado no fonte; não executado |
| UC36 | Registrar Liquidação Financeira | Formulário conectado no fonte; não executado |
| UC37 | Consultar Fluxo de Caixa | Formulário conectado no fonte; não executado |
| UC38 | Consultar Trilha de Auditoria | Tela/ação acrescentada; não executada |
| UC39 | Consultar Alertas Preventivos | Fluxo de consulta/fila revisado; não executado |
| UC40 | Cadastrar Pastagem | Integração existente preservada/revista; não retestada |
| UC41 | Transferir Animal entre Lotes | Tela/ação acrescentada; não executada |
| UC42 | Encerrar Sessão | Integração existente preservada/revista; não retestada |
| UC43 | Desativar Usuário | Integração existente preservada/revista; não retestada |
| UC44 | Consultar Evolução do Peso | Tela/ação acrescentada; não executada |
| UC45 | Registrar Horas de Uso | Formulário conectado no fonte; não executado |
| UC46 | Configurar Antecedência dos Alertas | Integração existente preservada/revista; não retestada |
| UC47 | Excluir Cadastro sem Histórico | Tela/ação acrescentada; não executada |
| UC48 | Apurar Custos da Tarefa | Formulário conectado no fonte; não executado |
| UC49 | Gerar Relatório Gerencial | Fluxo de consulta/fila revisado; não executado |
| UC50 | Registrar Manejo da Lavoura | Formulário conectado no fonte; não executado |
| UC51 | Registrar Movimentação de Estoque | Formulário conectado no fonte; não executado |
| UC52 | Acompanhar Execução das Tarefas | Formulário conectado no fonte; não executado |
| UC53 | Definir Calendário Sanitário | Formulário e consulta ligados à API; não executados |
| UC54 | Enviar Alertas por E-mail | Fluxo de consulta/fila revisado; não executado |
