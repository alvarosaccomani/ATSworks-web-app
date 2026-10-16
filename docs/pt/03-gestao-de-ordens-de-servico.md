# Módulo 03: Gestão Integral de Ordens de Serviço

## 1. Objetivo Funcional e Rotas de Acesso
Este módulo representa o núcleo operacional do **ATSworks**, gerenciando todo o ciclo de vida das Ordens de Serviço (OS): abertura, alocação de técnicos, planejamento de rotas, reagendamento, monitoramento de status e trilha de auditoria.

* **Rotas de Acesso**:
  * `/admin/user/works`: Lista geral de ordens de serviço.
  * `/admin/user/pending-works`: Fila de atendimentos pendentes e para reagendar.
  * `/admin/user/work/new`: Formulário de criação de ordem de serviço.
  * `/admin/user/work/:wrk_uuid`: Edição de ordem existente.
  * `/admin/user/works-order`: Interface de priorização e ordenação.
  * `/admin/user/work-schedule`: Visualização e agendamento em calendário.
  * `/admin/user/massive-works`: Geração em lote de serviços periódicos.

---

## 2. Painel Principal de Ordens (`WorksComponent`)
* **Localização do código**: `src/app/admin/user/works/`
* **Interfaces Adaptáveis**:
  * **Tabela Desktop (`desktop-only-view`)**: Grade completa com colunas: `#`, `CLIENTE`, `ROTA`, `DATA DO TRABALHO`, `CATEGORIA`, `STATUS`, `DESCRIÇÃO`, `HISTÓRICO`, `PLANILHA`, `ATUALIZAR` e `EXCLUIR`.
  * **Cartões Mobile (`mobile-only-view`)**: Lista em formato de cartões responsivos, pensada para supervisão operacional móvel.
* **Filtros de Pesquisa**:
  * Intervalo de datas: Data Inicial (`searchDateFrom`) e Data Final (`searchDateTo`).
  * Busca por nome de cliente (`searchCustomer`).
  * Filtro por status (`nz-select` integrado a `workStates`).
  * Ordenação dinâmica de colunas (`fieldSortValue`, `sortValue` ASC/DESC) e paginação (10, 25, 50, 100).
  * Ações "BUSCAR" e "LIMPAR BUSCA".
* **Ações em Linha**:
  * **Alteração Direta de Status**: Seletor rápido na coluna de status. Dispara confirmação via `SweetAlert2` e salva a transição com `WorksService.updateWork()`.
  * **Drawer Lateral de Histórico (`isHistoryDrawerOpen`)**: Painel retrátil que busca os registros em `WorksHistoryService.getWorksHistoriesByWorkUuid()`, exibindo datas, operadores e observações de cada mudança.
  * **Acesso à Folha de Trabalho**: Encaminha para `/admin/user/work-sheet/:wrk_uuid` se a ordem estiver pendente ou em reagendamento; ou para `/admin/user/work-sheet-view/:wrk_uuid` se já estiver finalizada.
  * **Edição de Cadastro**: Disponível apenas para ordens não concluídas.
  * **Exclusão**: Diálogo com `SweetAlert2` antes de executar `WorksService.deleteWork()`.

---

## 3. Cadastro e Edição de Ordens (`WorkComponent`)
* **Localização do código**: `src/app/admin/user/work/`
* **Tipo de Cliente (`nz-radio-group`)**:
  * **Cliente Fixo (`fixed_client`)**:
    * Seletor de Rota / Região (`routes`).
    * Seletor de Cliente (`customers`), com carregamento dinâmico.
    * Seletor de Endereço / Filial (`addresses`).
  * **Cliente Eventual (`eventual_client`)**:
    * Campos abertos: Nome do cliente (`wrk_customer`), Endereço (`wrk_address`) e Telefone (`wrk_phone`).
* **Dados da Ordem**:
  * Data do Atendimento (`wrk_workdate`): Campo de data obrigatório.
  * Descrição / Detalhes do serviço (`wrk_description`).
  * Modelo do Item / Categoria (`modelItems`): Renderiza dinamicamente a **Tabela de Detalhes Parametrizados** (`DynamicTableComponent`).
* **Tabela Dinâmica de Detalhes (`DynamicTableComponent`)**:
  * Permite preencher parâmetros técnicos e quantidades conforme a estrutura da categoria.
  * Exige campos obrigatórios com validação em tempo real (`wrkd_key`).
* **Alocação de Técnicos**:
  * Permite associar até 4 operadores simultâneos (`wrk_operator_uuid1` a `wrk_operator_uuid4`) cadastrados na empresa.
