# Módulo 02: Dashboard y Métricas en Tiempo Real

## 1. Objetivo Funcional y Rutas de Acceso
El módulo de Dashboard es el centro de control operativo y analítico de **ATSworks**. Brinda visibilidad en tiempo real sobre el volumen de órdenes de trabajo, el cumplimiento de servicios, la distribución por estados y la actividad reciente del personal y clientes.

* **Ruta de acceso**: `/admin/user/dashboard`
* **Layout**: `UserLayoutComponent` (`src/app/admin/user/user-layout/`).
* **Controlador**: `DashboardComponent` (`src/app/admin/user/dashboard/dashboard.component.ts`).

---

## 2. Elementos Visuales y Funcionalidades

### 2.1 Tarjetas de Métricas Dinámicas
* Muestra indicadores clave de rendimiento (KPIs) calculados dinámicamente según la empresa activa (`cmp_uuid`):
  * **Trabajos Totales**: Sumatoria de órdenes registradas en el período.
  * **Trabajos Pendientes**: Volumen de órdenes en cola de ejecución.
  * **Trabajos Finalizados**: Ratio de órdenes cumplimentadas.
  * **Trabajos a Reprogramar / Recuperar**: Alertas de servicios interrumpidos o postergados.

### 2.2 Gráficos Analíticos Interactivos (Apache ECharts)
* **Gráfico de Tendencias Temporales**: Evolución cronológica de órdenes de trabajo generadas vs. ejecutadas.
* **Gráfico de Distribución por Estados**: Gráfico circular/barras que desglosa el porcentaje de trabajos por cada estado operativo (`WorkStateInterface`).
* **Adaptabilidad Responsive**: `@HostListener('window:resize')` recalcula dinámicamente el tamaño de los canvas de ECharts ante cambios de resolución o rotación de pantallas móviles.

### 2.3 Feed de Actividad Reciente
* Listado cronológico de eventos registrados en la empresa: creación de nuevos clientes, asignación de órdenes de trabajo, cambios de estado y altas de usuarios.

---

## 3. Integración en Tiempo Real y Reactividad

### 3.1 Sincronización WebSocket (`SocketService`)
* El componente se suscribe a los eventos del servidor WebSocket (`Socket.IO`):
  * `work_created`, `work_updated`, `work_deleted`
  * `customer_created`, `customer_deleted`
  * `user_created`, `user_deleted`
* Al recibir una mutación de datos con el `cmp_uuid` coincidente, recarga automáticamente las métricas y los gráficos sin requerir refresco manual del navegador.

### 3.2 Conmutación Multitenant (`SharedDataService`)
* Se suscribe al observable `selectedCompany$`. Al cambiar de empresa en el selector superior, se reinicializan de inmediato los listeners de sockets y se recarga el tablero completo.
