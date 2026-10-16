# Módulo 07: Portal de Autoatendimento do Cliente

## 1. Objetivo Funcional e Rotas de Acesso
O Portal do Cliente disponibiliza um espaço transparente e restrito para que clientes acompanhem o andamento de suas ordens de serviço, visualizem comprovantes técnicos de execução e atualizem seus dados de acesso.

* **Rotas de Acesso**:
  * `/customer/customer-works`: Consulta de atendimentos do cliente autenticado.
  * `/customer/user`: Cadastro e senha do usuário cliente.
* **Layout contêiner**: `CustomerLayoutComponent` (`src/app/customer/customer-layout/`).

---

## 2. Acompanhamento de Ordens (`CustomerWorksComponent`)
* **Localização do código**: `src/app/customer/customer-works/`
* **Carregamento do Contexto do Cliente**:
  * Resgata as credenciais ativas (`usr_uuid` e `cmp_uuid`) do `SessionService`.
  * Localiza a conta do cliente via `CustomersService.getCustomerByUserId()` e lista os endereços com `AddressesService.getAddresses()`.
* **Filtros e Visualização**:
  * **Filtro de Filial / Endereço (`selectedAddressUuid`)**: Alterna entre as diferentes unidades da empresa contratante.
  * **Classificação por Data (`sortValue`)**: Exibe prioritariamente as ordens mais recentes (`DESC`).
  * **Paginação (`PaginationComponent`)**: Navegação por páginas em históricos volumosos.
* **Badges de Status Coloridos**:
  * Marcadores visuais destacados para cada fase: *Pendente* (amarelo), *Em Execução* (azul), *Concluído* (verde), *A Reprogramar* (vermelho).
* **Acesso às Fichas Técnicas**:
  * Botão com ícone de documento para visualização da Folha de Trabalho com fotos de início e fim, observações e assinatura técnica.

---

## 3. Perfil do Cliente (`UserComponent`)
* **Localização do código**: `src/app/customer/user/`
* Permite a conferência de dados cadastrais e a alteração da senha de acesso ao portal.
