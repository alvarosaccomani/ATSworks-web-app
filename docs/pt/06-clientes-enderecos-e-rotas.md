# Módulo 06: Clientes, Endereços e Rotas

## 1. Objetivo Funcional e Rotas de Acesso
Este módulo gerencia o cadastro completo de Clientes (CRM operacional), filiais e locais de atendimento com georreferenciamento exato, vinculação a planos de assinatura e sequência de paradas em rotas de atendimento.

* **Rotas de Acesso**:
  * `/admin/user/customers`: Catálogo de clientes cadastrados.
  * `/admin/user/customer/new`: Cadastro de novo cliente.
  * `/admin/user/customer/:cus_uuid`: Dados e edição do cliente.
  * `/admin/user/customers-order`: Ordenação e priorização de paradas por rota.
  * `/admin/user/customer-works`: Histórico de ordens de serviço do cliente.
  * `/admin/user/address/:cus_uuid/:adr_uuid/:cus_subscriptionplanbycustomer`: Gerenciamento de endereço e plano de serviço.

---

## 2. Cadastro de Clientes (`CustomersComponent` / `CustomerComponent`)
* **Localização do código**: `src/app/admin/user/customers/` e `src/app/admin/user/customer/`
* **Campos do Cliente**:
  * **Nome Completo / Razão Social (`cus_fullname`)**: Preenchimento obrigatório.
  * **CNPJ / CPF / Identificação Fiscal**: Registro fiscal do cliente.
  * **Telefone e E-mail**: Canais de contato para comunicados.
  * **Rota Padrão (`rou_uuid`)**: Vincula o cliente a uma região operacional pré-definida.
* **Ações Disponíveis**:
  * Busca ágil por razão social ou nome.
  * Acesso rápido às filiais e endereços do cliente.
  * Atalho para o histórico completo de ordens (`customer-works`).
  * Atualização e exclusão com diálogo de confirmação (`SweetAlert2`).

---

## 3. Endereços e Geolocalização (`AddressComponent`)
* **Localização do código**: `src/app/admin/user/address/`
* **Seletor de Coordenadas no Mapa (`MapPickerComponent`)**:
  * Permite marcar com precisão a latitude (`adr_lat`) e longitude (`adr_lng`) do endereço de atendimento.
  * Apoio com pesquisa reversa de logradouro via `GeocoderService`.
* **Vinculação com Planos de Assinatura (`SubscriptionPlanInterface`)**:
  * Associa o ponto de atendimento a um plano contratado (`cus_subscriptionplanbycustomer`), definindo a frequência e escopo dos serviços.

---

## 4. Ordenação de Paradas (`CustomersOrderComponent`)
* **Localização do código**: `src/app/admin/user/customers-order/`
* Recurso para ordenar a sequência de visita dos clientes de uma rota, otimizando o deslocamento das equipes técnicas em campo.
