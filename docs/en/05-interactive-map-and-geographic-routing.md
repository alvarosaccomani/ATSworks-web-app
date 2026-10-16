# Module 05: Interactive Map and Geographic Routing

## 1. Functional Purpose and Access Routes
The Map and Routing module enables spatial visualization of customers and active work orders, route optimization, leg distance calculation, and real-time geocoding for new service addresses.

* **Access Routes**:
  * `/admin/user/map-works`: Interactive operational map and route visualizer.
  * `/admin/user/routes`: Route and zone management list.
  * `/admin/user/route/:rou_uuid`: Route creation and configuration.

---

## 2. Operational Work Orders Map (`MapWorksComponent`)
* **Code location**: `src/app/admin/user/map-works/`
* **Cartographic Engine (MapLibre GL)**:
  * Vector tile rendering with WebGL acceleration, zoom, tilt, and compass orientation.
  * **Map Style Switcher**:
    * *Voyager / Voyager no labels*: Feature-rich daytime navigation style.
    * *Positron / Positron no labels*: Minimalist light basemap for dense route contrast.
    * *Dark Matter / Dark Matter no labels*: Low-light dark theme for evening operations.
    * *No Base*: Minimal barebones tile layout focusing strictly on polyline vectors.
* **Geocoding & Address Autocomplete (`GeocoderService`)**:
  * Real-time search query box connected to Nominatim/OpenStreetMap API.
  * Selecting an address automatically places a temporary map marker (`marcadorTemporal`) with exact latitude/longitude coordinates.
* **Route Polylines and Segment Measurements**:
  * Connected route polylines rendering sequential stops (`showPolylines`).
  * Real-time segment distance calculations (`showSegmentDistances`) displayed in meters or kilometers.
* **Customer Markers and Information Popups**:
  * Color-coded pins grouped by logistical route.
  * Interactive popups on marker click: Customer name, physical address, sequence index, and pending work order count (`pendingWorksCount`).
  * **Interactive Edit Mode (`isEditionMode`)**: Enables supervisors to adjust stop sequences dynamically.

---

## 3. Route Catalog (`RoutesComponent` / `RouteComponent`)
* **Code location**: `src/app/admin/user/routes/` & `src/app/admin/user/route/`
* Configures geographic operational zones (e.g., "North District", "Downtown", "Industrial Park"), assigning names, identification colors, and sorting priorities.
