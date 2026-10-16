# Módulo 06: Clientes, Direcciones y Recorridos

## 1. Objetivo Funcional y Rutas de Acceso
Este módulo gestiona la base de datos de Clientes (CRM operativo), la administración de múltiples sucursales/direcciones físicas con georreferenciación precisa, y la asignación a planes de suscripción y secuencias de visita por ruta.

* **Rutas de acceso**:
  * `/admin/user/customers`: Listado principal de clientes.
  * `/admin/user/customer/new`: Alta de nuevo cliente.
  * `/admin/user/customer/:cus_uuid`: Edición y consulta del cliente.
  * `/admin/user/customers-order`: Secuenciación y ordenamiento de paradas por recorrido.
  * `/admin/user/customer-works`: Historial de órdenes de trabajo asociadas al cliente.
  * `/admin/user/address/:cus_uuid/:adr_uuid/:cus_subscriptionplanbycustomer`: Formulario de dirección y plan de abono.

---

## 2. Gestión de Clientes (`CustomersComponent` / `CustomerComponent`)
* **Ubicación de código**: `src/app/admin/user/customers/` y `src/app/admin/user/customer/`
* **Campos del Perfil de Cliente**:
  * **Nombre Completo / Razón Social (`cus_fullname`)**: Campo obligatorio.
  * **Identificación Fiscal / DNI / CUIT**: Registro tributario del cliente.
  * **Teléfono y Correo Electrónico**: Medios de contacto para notificaciones automáticas.
  * **Recorrido Predeterminado (`rou_uuid`)**: Asocia al cliente a una zona logística habitual.
* **Acciones en Listado**:
  * Filtro de búsqueda rápida por nombre o razón social.
  * Acceso directo a la gestión de sus direcciones y sucursales.
  * Botón para consultar todos los trabajos históricos del cliente (`customer-works`).
  * Edición y eliminación con confirmación destructiva (`SweetAlert2`).

---

## 3. Direcciones y Geolocalización (`AddressComponent`)
* **Ubicación de código**: `src/app/admin/user/address/`
* **Selector Geográfico de Coordenadas (`MapPickerComponent`)**:
  * Permite al operador hacer clic en un mapa interactivo para fijar la latitud (`adr_lat`) y longitud (`adr_lng`) exactas del punto de servicio.
  * Integra búsqueda inversa de dirección mediante `GeocoderService`.
* **Vinculación con Planes de Suscripción (`SubscriptionPlanInterface`)**:
  * Asocia la dirección al plan contratado (`cus_subscriptionplanbycustomer`), definiendo periodicidad y tipo de mantenimiento preventivo acordado.

---

## 4. Secuenciación de Clientes por Recorrido (`CustomersOrderComponent`)
* **Ubicación de código**: `src/app/admin/user/customers-order/`
* Herramienta visual para ordenar las paradas de una ruta específica, garantizando que el personal técnico cubra los domicilios en un orden lógico y optimizado.
