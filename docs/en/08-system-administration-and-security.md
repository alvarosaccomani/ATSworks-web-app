# Module 08: System Administration and Security

## 1. Functional Purpose and Access Routes
The Administration and Security module equips platform administrators and enterprise managers with tools to manage multi-tenant enterprise parameters, role-based access control (RBAC), dynamic navigation menus, and foundational operational catalogs.

* **Access Routes**:
  * `/admin/application/company-settings/:cmp_uuid`: Global enterprise parameters and brand theming.
  * `/admin/application/resources-modules` & `resource-module/:remo_uuid`: Platform modules and security resources.
  * `/admin/application/permissions` & `permission/:per_uuid`: Granular permissions dictionary.
  * `/admin/application/rol-permissions`: Role-permission assignment matrix (RBAC).
  * `/admin/application/menu-items` & `menu-item/:mnu_uuid`: Navigation menu layout builder.
  * `/admin/application/users` & `user/:usr_uuid`: System users and administrator management.
  * `/admin/application/user-roles-company-settings/:cmp_uuid/:usr_uuid/:rol_uuid`: Multi-tenant assignments.
  * `/admin/application/items` & `item/:itm_uuid`: Master catalog of item types.
  * `/admin/application/metrics-types` & `metric-type/:mety_uuid`: Measurement units and metric types.
* **Layout**: `ApplicationLayoutComponent` (`src/app/admin/application/application-layout/`).

---

## 2. Multi-Tenant Organization Settings (`CompanySettingsComponent`)
* Manages tenant brand identity and operational constraints:
  * Corporate branding, logos, and UI color palettes.
  * Subscription tiers and quota configurations.
  * Automated notification schedules and operational alerts.

---

## 3. Security Architecture and RBAC
* **System Modules and Resources (`ResourcesModulesComponent`)**: Catalogs protected endpoints and views across the frontend architecture.
* **Granular Permissions (`PermissionsComponent`)**: Defines concrete resource actions (`create`, `read`, `update`, `delete`).
* **Role Permissions Matrix (`RolPermissionsComponent`)**: Grants specific entitlements to roles (`admin`, `operator`, `supervisor`, `client`). The `*appHasPermission` directive inspects these permissions at runtime to toggle UI elements.

---

## 4. Dynamic Navigation Menu and Catalogs
* **Menu Builder (`MenuItemsComponent` / `MenuItemComponent`)**: Configures application sidebars and headers, defining label text, FontAwesome icon tags, router links, and display order.
* **Master Items (`ItemsComponent`) & Metric Types (`MetricsTypesComponent`)**: Forms the schema foundations for technical item models (`models-items`) used across work orders.
