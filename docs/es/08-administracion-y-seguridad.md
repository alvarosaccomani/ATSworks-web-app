# Módulo 08: Administración del Sistema y Seguridad

## 1. Objetivo Funcional y Rutas de Acceso
El módulo de Administración y Configuración proporciona herramientas para superadministradores y gestores de plataforma, permitiendo la configuración multitenant de empresas, definición de esquemas de seguridad basados en roles (RBAC), armado dinámico del menú de navegación y parametrización de catálogos base.

* **Rutas de acceso**:
  * `/admin/application/company-settings/:cmp_uuid`: Parámetros globales y personalización de empresa.
  * `/admin/application/resources-modules` y `resource-module/:remo_uuid`: Módulos y recursos del sistema.
  * `/admin/application/permissions` y `permission/:per_uuid`: Diccionario de permisos granulares.
  * `/admin/application/rol-permissions`: Matriz de asignación de permisos por rol (RBAC).
  * `/admin/application/menu-items` y `menu-item/:mnu_uuid`: Generador de elementos de menú de navegación.
  * `/admin/application/users` y `user/:usr_uuid`: Gestión de usuarios operadores y administradores.
  * `/admin/application/user-roles-company-settings/:cmp_uuid/:usr_uuid/:rol_uuid`: Asignación multitenant.
  * `/admin/application/items` y `item/:itm_uuid`: Catálogo maestro de rubros y tipos de ítems.
  * `/admin/application/metrics-types` y `metric-type/:mety_uuid`: Unidades de medida y tipos de métricas.
* **Layout**: `ApplicationLayoutComponent` (`src/app/admin/application/application-layout/`).

---

## 2. Configuración Multitenant de Empresa (`CompanySettingsComponent`)
* Permite gestionar la identidad de cada empresa u organización dentro de la plataforma:
  * Logotipo corporativo, colores primarios y secundarios de la interfaz.
  * Límites y parámetros de planes de suscripción.
  * Reglas de notificación y alertas operativas.

---

## 3. Modelo de Seguridad y Permisos (RBAC)
* **Recursos y Módulos (`ResourcesModulesComponent`)**: Registra las rutas lógicas y componentes protegidos de la aplicación.
* **Catálogo de Permisos (`PermissionsComponent`)**: Define acciones granulares sobre recursos (`create`, `read`, `update`, `delete`).
* **Matriz de Roles y Permisos (`RolPermissionsComponent`)**: Asocia roles (`admin`, `operador`, `supervisor`, `cliente`) con permisos específicos. La directiva estructural `*appHasPermission` evalúa estos permisos en tiempo de ejecución para mostrar u ocultar elementos en la interfaz.

---

## 4. Menú Dinámico y Catálogos Maestros
* **Constructor de Menú (`MenuItemsComponent` / `MenuItemComponent`)**: Permite estructurar la barra de navegación lateral y superior definiendo etiquetas, iconos (FontAwesome), enlaces de enrutamiento y orden jerárquico.
* **Maestro de Rubros (`ItemsComponent`) y Métricas (`MetricsTypesComponent`)**: Base para la creación de modelos de ítems (`models-items`) utilizados en las órdenes de trabajo.
