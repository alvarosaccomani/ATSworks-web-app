# Módulo 03: Gestión Integral de Órdenes de Trabajo

## 1. Objetivo Funcional y Rutas de Acceso
Este módulo constituye el núcleo operativo de **ATSworks**, permitiendo la administración integral del ciclo de vida de las Órdenes de Trabajo (OT): creación, asignación técnica, planificación por rutas, reprogramación, seguimiento de estados e historial de auditoría.

* **Rutas de acceso**:
  * `/admin/user/works`: Grilla principal de órdenes de trabajo.
  * `/admin/user/pending-works`: Bandeja de trabajos pendientes y a reprogramar.
  * `/admin/user/work/new`: Alta de nueva orden de trabajo.
  * `/admin/user/work/:wrk_uuid`: Edición de orden existente.
  * `/admin/user/works-order`: Reordenamiento y priorización de órdenes.
  * `/admin/user/work-schedule`: Planificación de trabajos en vista calendario.
  * `/admin/user/massive-works`: Generación masiva de trabajos periódicos.

---

## 2. Grilla Principal de Trabajos (`WorksComponent`)
* **Ubicación de código**: `src/app/admin/user/works/`
* **Vistas Adaptativas**:
  * **Vista Escritorio (`desktop-only-view`)**: Tabla interactiva con columnas: `#`, `CLIENTE`, `RECORRIDO`, `FECHA DE TRABAJO`, `RUBRO`, `ESTADO`, `DESCRIPCIÓN`, `HISTORIAL`, `PLANILLA`, `ACTUALIZAR` y `ELIMINAR`.
  * **Vista Móvil (`mobile-only-view`)**: Tarjetas condensadas optimizadas para tablets y teléfonos de supervisión en campo.
* **Filtros Avanzados**:
  * Rango de fechas: `F.Desde` (`searchDateFrom`) y `F.Hasta` (`searchDateTo`).
  * Búsqueda por cliente (`searchCustomer`).
  * Selector de estado (`nz-select` vinculado a `workStates`).
  * Ordenamiento dinámico (`fieldSortValue`, `sortValue` ASC/DESC) e ítems por página (10, 25, 50, 100).
  * Botones "BUSCAR" y "LIMPIAR BÚSQUEDA".
* **Acciones en Grilla**:
  * **Cambio Rápido de Estado**: Selector directo en la columna "ESTADO". Abre un modal de confirmación con `SweetAlert2` y persiste la transición mediante `WorksService.updateWork()`.
  * **Drawer de Historial (`isHistoryDrawerOpen`)**: Panel lateral deslizante que consulta `WorksHistoryService.getWorksHistoriesByWorkUuid()` y muestra la línea de tiempo de cambios de estado, fecha, operario y comentarios.
  * **Acceso a Planilla**: Redirige a `/admin/user/work-sheet/:wrk_uuid` si el estado es "Pendiente" o "A Recuperar/Reprogramar"; o a `/admin/user/work-sheet-view/:wrk_uuid` si la orden ya fue cerrada.
  * **Edición**: Habilitado exclusivamente para órdenes no finalizadas.
  * **Eliminación**: Modal `SweetAlert2` con confirmación destructiva invocando `WorksService.deleteWork()`.

---

## 3. Formulario ABM de Trabajo (`WorkComponent`)
* **Ubicación de código**: `src/app/admin/user/work/`
* **Modalidad de Cliente (`nz-radio-group`)**:
  * **Cliente Fijo (`fixed_client`)**:
    * Selector de Recorrido / Zona (`routes`).
    * Selector de Cliente (`customers`), con carga asíncrona de datos de contacto.
    * Selector de Dirección / Sucursal (`addresses`).
  * **Cliente Eventual (`eventual_client`)**:
    * Campos libres de texto: Nombre del cliente (`wrk_customer`), Dirección (`wrk_address`) y Teléfono de contacto (`wrk_phone`).
* **Configuración del Servicio**:
  * Fecha de Trabajo (`wrk_workdate`): Selector de fecha requerido.
  * Descripción / Observaciones del servicio (`wrk_description`).
  * Modelo / Rubro de Ítem (`modelItems`): Al seleccionar un modelo, se instancia dinámicamente la **Tabla Dinámica de Detalles** (`DynamicTableComponent`).
* **Tabla Dinámica de Detalles (`DynamicTableComponent`)**:
  * Permite ingresar especificaciones técnicas (valores, parámetros de inspección o cantidades) basados en la plantilla del rubro.
  * Valida obligatoriedad en campos requeridos (`wrkd_key`).
* **Asignación de Personal Técnico**:
  * Permite asignar hasta 4 operarios concurrentes (`wrk_operator_uuid1` a `wrk_operator_uuid4`) desde la nómina de usuarios habilitados de la empresa.
