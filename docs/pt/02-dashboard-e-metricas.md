# Módulo 02: Dashboard e Métricas em Tempo Real

## 1. Objetivo Funcional e Rotas de Acesso
O módulo Dashboard atua como o centro de comando operacional e analítico do **ATSworks**. Oferece acompanhamento em tempo real do volume de ordens de serviço, índices de conclusão, distribuição por status e histórico de atividades recentes.

* **Rota de Acesso**: `/admin/user/dashboard`
* **Layout**: `UserLayoutComponent` (`src/app/admin/user/user-layout/`).
* **Controlador**: `DashboardComponent` (`src/app/admin/user/dashboard/dashboard.component.ts`).

---

## 2. Componentes Visuais e Recursos

### 2.1 Cartões de Métricas Dinâmicas
* Apresenta indicadores-chave de desempenho (KPIs) parametrizados pela empresa ativa (`cmp_uuid`):
  * **Total de Trabalhos**: Contagem geral de ordens registradas no período.
  * **Trabalhos Pendentes**: Fila de ordens aguardando atendimento.
  * **Trabalhos Concluídos**: Quantidade e porcentagem de serviços finalizados com sucesso.
  * **A Recuperar / Reprogramar**: Alertas de ordens pausadas ou reagendadas.

### 2.2 Gráficos Analíticos Interativos (Apache ECharts)
* **Gráfico de Tendências**: Acompanhamento cronológico de ordens abertas versus finalizadas.
* **Distribuição por Status**: Visualização em setores/barras da proporção de ordens por cada estado (`WorkStateInterface`).
* **Adaptação Responsiva**: O listener `@HostListener('window:resize')` redimensiona os gráficos instantaneamente em mudanças de resolução ou orientação de tela.

### 2.3 Linha do Tempo de Atividades Recentes
* Registro cronológico dos eventos da empresa: inclusão de clientes, criação de ordens de serviço, transições de status e ações de usuários.

---

## 3. Sincronização em Tempo Real e Reatividade

### 3.1 Conexão WebSocket (`SocketService`)
* Monitora eventos emitidos via `Socket.IO`:
  * `work_created`, `work_updated`, `work_deleted`
  * `customer_created`, `customer_deleted`
  * `user_created`, `user_deleted`
* Ao detectar atualizações pertinentes à empresa selecionada, o painel atualiza seus dados de forma transparente, sem requerer recarregamento da página.

### 3.2 Alternância de Empresa (`SharedDataService`)
* Integração com o fluxo `selectedCompany$`. Ao selecionar outra organização no menu superior, os ouvintes de sockets são reiniciados e as métricas recarregadas automaticamente.
