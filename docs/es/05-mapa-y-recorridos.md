# Módulo 05: Mapa Interactivo y Ruteo Geográfico

## 1. Objetivo Funcional y Rutas de Acceso
El módulo de Mapa y Ruteo permite visualizar espacialmente la distribución geográfica de los clientes y las órdenes de trabajo, optimizar recorridos de visita, calcular distancias entre paradas y geocodificar nuevas direcciones en tiempo real.

* **Rutas de acceso**:
  * `/admin/user/map-works`: Mapa interactivo de trabajos y recorridos.
  * `/admin/user/routes`: Listado de rutas y recorridos operativos.
  * `/admin/user/route/:rou_uuid`: Creación y edición de un recorrido.

---

## 2. Mapa Operativo de Trabajos (`MapWorksComponent`)
* **Ubicación de código**: `src/app/admin/user/map-works/`
* **Motor Cartográfico (MapLibre GL)**:
  * Renderizado vectorial acelerado por WebGL con controles de zoom, rotación y centrado.
  * **Selector de Capas Cartográficas**:
    * *Voyager / Voyager no labels*: Mapa cartográfico detallado para navegación diurna.
    * *Positron / Positron no labels*: Fondo neutro claro ideal para contrastar marcadores y rutas densas.
    * *Dark Matter / Dark Matter no labels*: Modo oscuro para operaciones nocturnas o bajo deslumbramiento.
    * *No Base*: Capa base mínima para enfoque exclusivo en polilíneas.
* **Geocodificación y Búsqueda de Direcciones (`GeocoderService`)**:
  * Campo de texto reactivo con autocompletado conectado a Nominatim/OpenStreetMap.
  * Al seleccionar una sugerencia, sitúa un marcador temporal en el mapa (`marcadorTemporal`) con latitud y longitud exactas.
* **Capas de Ruta y Polilíneas**:
  * Trazado de líneas de conexión entre clientes de un mismo recorrido (`showPolylines`).
  * Cálculo y visualización dinámica de distancias de segmentos en kilómetros/metros (`showSegmentDistances`).
* **Marcadores y Popups de Clientes**:
  * Marcadores diferenciados por color de recorrido.
  * Popup informativo al hacer clic en un cliente: Nombre, dirección, orden de visita y cantidad de trabajos pendientes (`pendingWorksCount`).
  * **Modo Edición (`isEditionMode`)**: Permite ajustar la secuencia de paradas de la cuadrilla.

---

## 3. Catálogo de Recorridos (`RoutesComponent` / `RouteComponent`)
* **Ubicación de código**: `src/app/admin/user/routes/` y `src/app/admin/user/route/`
* Permite parametrizar las zonas logísticas (e.g., "Zona Norte", "Centro", "Corredor Industrial"), asignando un nombre, color identificador y orden de prioridad.
