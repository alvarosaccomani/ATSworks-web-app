# Módulo 08: Administração do Sistema e Segurança

## 1. Objetivo Funcional e Rotas de Acesso
O módulo de Administração e Segurança disponibiliza recursos para administradores gerenciarem múltiplos ambientes (multi-tenant), definirem políticas de controle de acesso por papéis (RBAC), montarem a estrutura de menus dinâmicos e cadastrarem tabelas mestras.

* **Rotas de Acesso**:
  * `/admin/application/company-settings/:cmp_uuid`: Parâmetros gerais e identidade da empresa.
  * `/admin/application/resources-modules` e `resource-module/:remo_uuid`: Módulos e recursos protegidos.
  * `/admin/application/permissions` e `permission/:per_uuid`: Catálogo de permissões granulares.
  * `/admin/application/rol-permissions`: Matriz de papéis e permissões (RBAC).
  * `/admin/application/menu-items` e `menu-item/:mnu_uuid`: Construtor de menus de navegação.
  * `/admin/application/users` e `user/:usr_uuid`: Cadastro de usuários e operadores.
  * `/admin/application/user-roles-company-settings/:cmp_uuid/:usr_uuid/:rol_uuid`: Associação multi-tenant.
  * `/admin/application/items` e `item/:itm_uuid`: Itens e categorias mestras.
  * `/admin/application/metrics-types` e `metric-type/:mety_uuid`: Tipos de métricas e unidades de medida.
* **Layout**: `ApplicationLayoutComponent` (`src/app/admin/application/application-layout/`).

---

## 2. Configurações da Empresa (`CompanySettingsComponent`)
* Gerencia os parâmetros operacionais da organização contratante:
  * Logotipo, temas de cores e identidade visual da aplicação.
  * Limites de uso e parâmetros dos planos de assinatura.
  * Regras de alerta e notificações operacionais.

---

## 3. Modelo de Segurança e Permissões (RBAC)
* **Módulos e Recursos (`ResourcesModulesComponent`)**: Registra as telas e endpoints controlados do sistema.
* **Permissões Granulares (`PermissionsComponent`)**: Especifica as ações possíveis sobre recursos (`create`, `read`, `update`, `delete`).
* **Matriz de Funções e Permissões (`RolPermissionsComponent`)**: Atribui os privilégios a cada papel (`admin`, `operador`, `supervisor`, `cliente`). A diretiva `*appHasPermission` utiliza essa matriz para controlar a exibição de elementos na interface.

---

## 4. Menu Dinâmico e Cadastros Mestres
* **Editor de Menus (`MenuItemsComponent` / `MenuItemComponent`)**: Permite organizar a navegação lateral e superior, definindo títulos, ícones (FontAwesome), rotas e posições relativas.
* **Tabelas de Itens (`ItemsComponent`) e Métricas (`MetricsTypesComponent`)**: Fornecem as bases para os modelos de itens (`models-items`) utilizados no preenchimento das ordens de serviço.
