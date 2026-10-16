# Módulo 07: Portal de Autoservicio para Clientes

## 1. Objetivo Funcional y Rutas de Acceso
El Portal del Cliente ofrece un entorno restringido y transparente para que los clientes corporativos y particulares consulten el estado de sus órdenes de trabajo, descarguen comprobantes técnicos y gestionen sus datos de acceso.

* **Rutas de acceso**:
  * `/customer/customer-works`: Lista de trabajos del cliente logueado.
  * `/customer/user`: Perfil y credenciales del usuario cliente.
* **Layout contenedor**: `CustomerLayoutComponent` (`src/app/customer/customer-layout/`).

---

## 2. Visualización de Trabajos (`CustomerWorksComponent`)
* **Ubicación de código**: `src/app/customer/customer-works/`
* **Carga de Contexto del Cliente**:
  * Obtiene la identidad (`usr_uuid`) y empresa (`cmp_uuid`) desde `SessionService`.
  * Consulta el cliente asociado mediante `CustomersService.getCustomerByUserId()` y carga sus sucursales con `AddressesService.getAddresses()`.
* **Filtros de Consulta**:
  * **Selector de Dirección / Sucursal (`selectedAddressUuid`)**: Permite conmutar entre diferentes sedes o inmuebles del cliente.
  * **Ordenamiento Temporal (`sortValue`)**: Por defecto muestra los servicios más recientes primero (`DESC`).
  * **Paginación (`PaginationComponent`)**: Navegación por páginas para históricos extensos de servicio.
* **Badges y Estados Visuales**:
  * Etiquetas con códigos de color según el estado del trabajo: *Pendiente* (amarillo/naranja), *En Progreso* (azul), *Finalizado* (verde), *A Reprogramar* (rojo).
* **Acceso a Fichas de Servicio**:
  * Botón directo con icono de PDF para visualizar la Hoja de Trabajo con fotos de inicio y fin, materiales y firma técnica.

---

## 3. Perfil de Usuario Cliente (`UserComponent`)
* **Ubicación de código**: `src/app/customer/user/`
* Permite al usuario verificar sus datos de contacto y actualizar su contraseña de acceso al portal.
