# Módulo 04: Folha de Trabalho e Operações de Campo

## 1. Objetivo Funcional e Rotas de Acesso
O módulo de Folha de Trabalho digitaliza as atividades dos técnicos em campo. Permite documentar a realização de cada serviço, registrar evidências fotográficas, lançar medições técnicas e operar mesmo em locais sem sinal de internet (offline).

* **Rotas de Acesso**:
  * `/admin/user/work-sheet/:wrk_uuid`: Assistente interativo de execução de ordem de serviço.
  * `/admin/user/work-sheet-view/:wrk_uuid`: Relatório técnico de leitura para conferência e emissão ao cliente.
  * `/admin/user/user-works`: Fila de tarefas atribuídas especificamente ao técnico conectado.

---

## 2. Fluxo Guiado de Execução (`WorkSheetComponent`)
* **Localização do código**: `src/app/admin/user/work-sheet/`
* **Etapas do Assistente (`MultiStepComponent`)**:
  1. **Passo 1 - Inicialização e Registro Inicial**:
     * Conferência dos dados do cliente, endereço com mapa e escopo do trabalho.
     * Captura de foto do estado inicial com a câmera (`CameraComponent`), salva em `initImage`.
  2. **Passo 2 - Detalhes Técnicos e Medições**:
     * Preenchimento de checklist operacional em `workDetailsDetail`: medições realizadas, itens aplicados e números de série.
  3. **Passo 3 - Conclusão e Registro Final**:
     * Inclusão de observações operacionais em `workDetailsObservations`.
     * Definição do novo status (ex.: "Concluído", "A Recuperar/Reprogramar").
     * Captura de foto de comprovação de conclusão (`finishImage`).
  4. **Passo 4 - Assinatura e Encerramento**:
     * Validação do operador responsável (`wrkd_worker`).
     * Confirmação final e envio do atendimento.

---

## 3. Funcionamento Offline e Sincronização

### 3.1 Armazenamento Local com PouchDB (`PouchdbService`)
* Caso o técnico esteja sem cobertura de rede móvel, os dados em Base64 das fotos, notas e status são salvos no banco local IndexedDB via `PouchDB`.

### 3.2 Detecção de Conexão (`ConnectionService`)
* Monitora a conectividade da rede (`navigator.onLine`).
* Ao restabelecer a conexão com a internet, os registros pendentes são enviados em lote para o servidor central através de `WorksService` e `WorksAttachmentsService`.

---

## 4. Visualização de Relatório Concluído (`WorkSheetViewComponent`)
* **Localização do código**: `src/app/admin/user/work-sheet-view/`
* Exibe a ficha técnica consolidada com fotos de antes e depois, materiais utilizados, horários e operador responsável para conferência de supervisão e impressão.
