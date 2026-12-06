import { Component, DestroyRef, OnInit, OnDestroy, ViewChild, ElementRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import maplibregl, { Map as MapLibreMap } from 'maplibre-gl';
import { SessionService } from '../../../core/services/session.service';
import { SharedDataService } from '../../../core/services/shared-data.service';
import { FullAddress, GeocoderService, GeocodingResult } from '../../../core/services/geocoder.service';
import { WorksService } from '../../../core/services/works.service';
import { WorkStatesService } from '../../../core/services/work-states.service';
import { WorkStateInterface } from '../../../core/interfaces/work-state';
import { resolveWorkStateUuid } from '../../../core/utils/catalog-resolver';

export interface Cliente {
  id: string;
  nombre: string;
  lat: number | null;
  lng: number | null;
  pendingWorksCount?: number;
  orden?: number;
}

interface Recorrido {
  id: string;
  nombre: string;
  clientes: Cliente[];
  color?: string;
  visible?: boolean;
  expanded?: boolean;
}

export interface MapStyleOption {
  name: string;
  value: string;
  imageUrl: string;
}

/**
 * @description Componente de mapa cartográfico interactivo basado en MapLibre GL.
 * Permite visualizar geográficamente órdenes de trabajo y clientes agrupados por recorridos logísticos,
 * trazar polilíneas de ruta con distancias de tramos, conmutar entre diferentes estilos cartográficos
 * (Voyager, Positron, Dark Matter) y geocodificar nuevas direcciones en tiempo real con `GeocoderService`.
 */
@Component({
  selector: 'app-map-works',
  standalone: true,
  imports: [
    FormsModule,
    NzSelectModule
  ],
  templateUrl: './map-works.component.html',
  styleUrl: './map-works.component.scss'
})
export class MapWorksComponent implements OnInit, OnDestroy {
  @ViewChild('map', { static: true }) mapContainer!: ElementRef;

  public busquedaDireccion = false;

  protected mapStyles: MapStyleOption[] = [
    { name: "No Base", value: "https://demotiles.maplibre.org/style.json", imageUrl: "assets/imgs/tipos_mapas/no_base.png" },
    { name: "Voyager", value: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json", imageUrl: "assets/imgs/tipos_mapas/voyager.png" },
    { name: "Voyager no labels", value: "https://basemaps.cartocdn.com/gl/voyager-nolabels-gl-style/style.json", imageUrl: "assets/imgs/tipos_mapas/voyager_nolabels.png" },
    { name: "Positron", value: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json", imageUrl: "assets/imgs/tipos_mapas/positron.png" },
    { name: "Positron no labels", value: "https://basemaps.cartocdn.com/gl/positron-nolabels-gl-style/style.json", imageUrl: "assets/imgs/tipos_mapas/positron_nolabels.png" },
    { name: "Dark Matter", value: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json", imageUrl: "assets/imgs/tipos_mapas/dark_matter.png" },
    { name: "Dark Matter no labels", value: "https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json", imageUrl: "assets/imgs/tipos_mapas/dark_matter_nolabels.png" }
  ];

  public map!: MapLibreMap;

  // Estilo actual (usa el primero por defecto)
  protected selectedStyleUrl = this.mapStyles[0].value;

  // Datos estructurados por recorrido
  public recorridos: Recorrido[] = [
    {
      id: 'r1',
      nombre: 'Recorrido Centro',
      clientes: [
        { id: '1', nombre: 'Cliente A', lat: -34.6037, lng: -58.3816 },
        { id: '2', nombre: 'Cliente B', lat: -34.6175, lng: -58.3633 }
      ]
    }
  ];

  private cmp_uuid!: string;

  //Pagination
  public page: number = 1; //Page number we are on. Will be 1 the first time the component is loaded (<li> hidden)
  public perPage: number = 10; //Number of items displayed per page
  public numElements!: number; //Total existing items
  public selectedRecorridoId: string = "r1";
  public showPolylines: boolean = true;
  public showSegmentDistances: boolean = false;
  public showLegend: boolean = true;
  public isEditionMode: boolean = false;
  public isConfigExpanded: boolean = false;

  private readonly destroyRef = inject(DestroyRef);

  // Variables para filtros
  public searchWorkState: string = resolveWorkStateUuid([], 'pending');
  public searchRoute: string = "";
  public fieldSortValue: string = "wrk_workdate";
  public sortValue: string = "ASC";
  public workStates: WorkStateInterface[] = [];
  private mapInteractionsBound = false;

  // Estado UI
  public busqueda = '';
  public resultados: GeocodingResult[] = [];
  public clienteTemporal: Cliente | null = null;
  public clienteSeleccionado: Cliente | null = null;
  private marcadorTemporal: maplibregl.Marker | null = null;
  private activePopup: maplibregl.Popup | null = null;
  private lockedSelection: boolean = false;
  private hoveredRouteId: string | null = null;
  private onPopupClose = () => {
    this.lockedSelection = false;
    this.clienteSeleccionado = null;
    this.refreshHighlightStyle();
  };
  private routeColors: string[] = [
    '#3b82f6', // Azul
    '#10b981', // Verde
    '#f59e0b', // Naranja
    '#ef4444', // Rojo
    '#8b5cf6', // Violeta
    '#ec4899', // Rosa
    '#14b8a6', // Turquesa
    '#6b7280'  // Gris
  ];

  constructor(
    private _sessionService: SessionService,
    private _sharedDataService: SharedDataService,
    private _geocoderService: GeocoderService,
    private _worksService: WorksService,
    private _workStatesService: WorkStatesService
  ) { }

  ngOnInit(): void {
    this.cmp_uuid = this._sessionService.getCompany().cmp_uuid;

    this.initializeMap();
    this.loadWorkStatesAndPendingWorks(this.cmp_uuid);

    this._sharedDataService.selectedCompany$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((company) => {
      if (company && company.cmp_uuid !== this.cmp_uuid) {
        this.cmp_uuid = company.cmp_uuid;
        this.loadWorkStatesAndPendingWorks(this.cmp_uuid);
      }
    });
  }

  private loadWorkStatesAndPendingWorks(cmp_uuid: string): void {
    this._workStatesService.getWorkStates(cmp_uuid).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (response) => {
        this.workStates = response?.data || [];
        this.searchWorkState = resolveWorkStateUuid(this.workStates, 'pending');
        this.loadPendingWorks(cmp_uuid);
      },
      error: (err) => {
        console.error('[MapWorksComponent] Error al obtener estados de trabajo:', err);
        this.loadPendingWorks(cmp_uuid);
      }
    });
  }

  private loadPendingWorks(cmp_uuid: string): void {
    this._worksService.getPendingWorks(cmp_uuid, this.searchWorkState, this.searchRoute, this.page, this.perPage, this.fieldSortValue, this.sortValue)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (response.data) {
            this.recorridos = this.convertirAPendientes(response.data);
            if (this.recorridos.length > 0) {
              this.selectedRecorridoId = this.recorridos[0].id;
            }
            if (this.map && this.map.loaded()) {
              this.renderClusteredMarkers();
              this.ajustarCamaraAMarcadores();
            }
          }
        },
        error: (error) => {
          console.error('[MapWorksComponent] Error al obtener trabajos pendientes:', error);
        }
      });
  }

  ngOnDestroy(): void {
    if (this.activePopup) {
      this.activePopup.off('close', this.onPopupClose);
      this.activePopup.remove();
      this.activePopup = null;
    }
    if (this.marcadorTemporal) {
      this.marcadorTemporal.remove();
      this.marcadorTemporal = null;
    }
    if (this.map) {
      this.map.remove();
    }
  }

  /**
   * Convierte el array de trabajos pendientes del backend a un array de recorridos.
   * Agrupa los trabajos por wrks_uuid y rou_name para formar recorridos,
   * y dentro de cada recorrido agrega los clientes únicos con su ubicación.
   */
  private convertirAPendientes(data: any[]): Recorrido[] {
    const recorridosMap: Map<string, Recorrido> = new Map();

    for (const trabajo of data) {
      const rouUuid = trabajo.adr?.cus?.rou?.rou_uuid;
      const rouName = trabajo.adr?.cus?.rou?.rou_name || 'Sin nombre';
      const clienteId = trabajo.adr?.cus?.cus_uuid;
      const clienteNombre = trabajo.adr?.cus?.cus_fullname || 'Cliente sin nombre';
      const lat = trabajo.adr?.adr_lat ?? null;
      const lng = trabajo.adr?.adr_lng ?? null;

      // Si no hay cliente identificado, lo omitimos
      if (!clienteId) continue;

      // Crear o recuperar el recorrido
      const key = rouUuid || 'sin-recorrido';
      if (!recorridosMap.has(key)) {
        const colorIndex = recorridosMap.size % this.routeColors.length;
        recorridosMap.set(key, {
          id: key,
          nombre: rouName,
          clientes: [],
          color: this.routeColors[colorIndex],
          visible: true,
          expanded: true
        });
      }

      const recorrido = recorridosMap.get(key)!;

      // Crear o recuperar el cliente en el recorrido
      let cliente = recorrido.clientes.find((c: any) => c.id === clienteId);
      if (!cliente) {
        cliente = {
          id: clienteId,
          nombre: clienteNombre,
          lat,
          lng,
          pendingWorksCount: 0
        };
        recorrido.clientes.push(cliente);
      }
      cliente.pendingWorksCount!++;
    }

    const recorridos = Array.from(recorridosMap.values());
    for (const rec of recorridos) {
      rec.clientes.forEach((cli, idx) => {
        cli.orden = idx + 1;
      });
    }

    return recorridos;
  }

  public initializeMap(): void {
    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      style: this.selectedStyleUrl,
      center: [-58.3816, -34.6037],
      zoom: 11
    });

    this.map.addControl(new maplibregl.NavigationControl(), 'top-right');
    this.map.addControl(new maplibregl.FullscreenControl(), 'top-right');

    this.map.on('load', () => {
      this.renderClusteredMarkers();
      this.ajustarCamaraAMarcadores();
    });

    this.map.on('click', (e) => {
      if (!this.isEditionMode) return;

      // Ignorar clics en marcadores o clusters existentes
      const features = this.map.queryRenderedFeatures(e.point, { layers: ['unclustered-point', 'clusters'] });
      if (features && features.length > 0) return;

      const { lng, lat } = e.lngLat;

      // Opcional: mostrar marcador temporal
      this.mostrarMarcadorTemporal([lng, lat]);

      // Convertir coordenadas a dirección (geocodificación inversa)
      this.obtenerDireccionDesdeCoordenadas(lat, lng).then(direccionCompleta => {
        const nuevoCliente: Cliente = {
          id: crypto.randomUUID(),
          nombre: direccionCompleta.address|| `Cliente en ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          lat: direccionCompleta.lat,
          lng: direccionCompleta.lng
        };
        this.clienteTemporal = nuevoCliente;
      });
    });
  }

  // Método para cambiar el estilo
  public changeMapStyle(styleUrl: string): void {
    this.selectedStyleUrl = styleUrl;
  
    // Guarda una copia de los datos antes de cambiar
    const allClientes = this.recorridos.flatMap(r => r.clientes);

    // Cambia el estilo
    this.map.setStyle(styleUrl);

    // Cuando el nuevo estilo esté listo, vuelve a agregar los datos
    this.map.once('styledata', () => {
      this.renderClusteredMarkers();
    });
  }

  public getStyleByValue(value: string): MapStyleOption | undefined {
    return this.mapStyles.find(style => style.value === value);
  }

  private mostrarMarcadorTemporal(lngLat: [number, number]): void {
    if (this.marcadorTemporal) {
      this.marcadorTemporal.remove();
    }

    const el = document.createElement('div');
    el.style.width = '20px';
    el.style.height = '20px';
    el.style.background = 'red';
    el.style.borderRadius = '50%';
    el.style.border = '2px solid white';

    this.marcadorTemporal = new maplibregl.Marker({ element: el })
      .setLngLat(lngLat)
      .addTo(this.map);
  }

  // === BÚSQUEDA Y GUARDADO ===
  public buscarDireccion(): void {
    if (!this.busqueda.trim()) return;
    this._geocoderService.search(this.busqueda).subscribe({
      next: (res) => (this.resultados = res),
      error: (err) => console.error('Error en geocodificación', err)
    });
  }

  public seleccionarDireccion(resultado: GeocodingResult): void {
    const nuevoCliente: Cliente = {
      id: crypto.randomUUID(),
      nombre: resultado.display_name,
      lat: parseFloat(resultado.lat),
      lng: parseFloat(resultado.lon)
    };

    this.clienteTemporal = nuevoCliente;
    this.resultados = [];
    this.busqueda = '';

    if (nuevoCliente.lat == null || nuevoCliente.lng == null) return;

    this.map.flyTo({ center: [nuevoCliente.lng, nuevoCliente.lat], zoom: 15 });
  }

  public guardarCliente(cliente: Cliente, recorridoId: string): void {
    const recorrido = this.recorridos.find(r => r.id === recorridoId);
    if (recorrido) {
      recorrido.clientes.push(cliente);
      this.renderClusteredMarkers(); // Actualiza clusters
    }
    this.clienteTemporal = null;
    if (this.marcadorTemporal) {
      this.marcadorTemporal.remove();
      this.marcadorTemporal = null;
    }
  }

  private async obtenerDireccionDesdeCoordenadas(lat: number, lng: number): Promise<FullAddress> {
    return new Promise((resolve) => {
      this._geocoderService.reverseGeocode(lat, lng).subscribe({
        next: (direccionCompleta) => resolve(direccionCompleta),
        error: () => {
          // En caso de error, devolvemos un FullAddress mínimo
          resolve({
            lat,
            lng,
            address: `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`,
            provincia: undefined,
            ciudad: undefined,
            codigoPostal: undefined
          });
        }
      });
    });
  }

  // === CLUSTERING ===
  private renderClusteredMarkers(): void {
    // Limpiar capas anteriores
    ['clusters', 'cluster-count', 'unclustered-point', 'unclustered-point-label', 'recorrido-lines-layer', 'segment-midpoint-labels'].forEach(id => {
      if (this.map.getLayer(id)) this.map.removeLayer(id);
    });
    if (this.map.getSource('clientes')) this.map.removeSource('clientes');
    if (this.map.getSource('recorrido-lines')) this.map.removeSource('recorrido-lines');
    if (this.map.getSource('segment-midpoints')) this.map.removeSource('segment-midpoints');

    // Filtrar recorridos visibles y mapear sus clientes adjuntando el color e ID de su recorrido
    const activeRecorridos = this.recorridos.filter(r => r.visible !== false);

    const allClientes = activeRecorridos
      .flatMap(r => r.clientes.map(c => ({
        ...c,
        routeId: r.id,
        routeColor: r.color || '#0074d9'
      })))
      .filter(cliente => cliente.lat != null && cliente.lng != null);

    const geojson = {
      type: 'FeatureCollection' as const,
      features: allClientes.map(cliente => {
        return {
          type: 'Feature' as const,
          properties: {
            ...cliente,
            lat: cliente.lat!,
            lng: cliente.lng!,
            orden: String(cliente.orden || '')
          },
          geometry: {
            type: 'Point' as const,
            coordinates: [cliente.lng!, cliente.lat!]
          }
        };
      })
    };

    // 1. Trazado de líneas de recorrido
    const linesGeojson = {
      type: 'FeatureCollection' as const,
      features: activeRecorridos.map(recorrido => {
        const coords = recorrido.clientes
          .filter(c => c.lng != null && c.lat != null)
          .map(c => [c.lng!, c.lat!]);
        
        return {
          type: 'Feature' as const,
          properties: {
            recorridoId: recorrido.id,
            routeColor: recorrido.color || '#3b82f6'
          },
          geometry: {
            type: 'LineString' as const,
            coordinates: coords
          }
        };
      })
    };

    this.map.addSource('recorrido-lines', {
      type: 'geojson',
      data: linesGeojson
    });

    this.map.addLayer({
      id: 'recorrido-lines-layer',
      type: 'line',
      source: 'recorrido-lines',
      layout: {
        'visibility': this.showPolylines ? 'visible' : 'none'
      },
      paint: {
        'line-color': ['coalesce', ['get', 'routeColor'], '#3b82f6'],
        'line-width': [
          'case',
          ['==', ['get', 'recorridoId'], this.hoveredRouteId || ''],
          6,
          3
        ],
        'line-opacity': [
          'case',
          ['==', ['get', 'recorridoId'], this.hoveredRouteId || ''],
          1.0,
          0.6
        ]
      }
    });

    // 2. Fuente de clientes
    this.map.addSource('clientes', {
      type: 'geojson',
      data: geojson,
      cluster: true,
      clusterMaxZoom: 14,
      clusterRadius: 50
    });

    // Clusters
    this.map.addLayer({
      id: 'clusters',
      type: 'circle',
      source: 'clientes',
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': '#51bbd6',
        'circle-radius': 20
      }
    });

    // Número en cluster
    this.map.addLayer({
      id: 'cluster-count',
      type: 'symbol',
      source: 'clientes',
      filter: ['has', 'point_count'],
      layout: {
        'text-field': '{point_count_abbreviated}',
        'text-size': 12
      }
    });

    const selectedId = this.clienteSeleccionado?.id || '';

    // Puntos individuales
    this.map.addLayer({
      id: 'unclustered-point',
      type: 'circle',
      source: 'clientes',
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': ['coalesce', ['get', 'routeColor'], '#0074d9'],
        'circle-radius': [
          'case',
          ['==', ['get', 'id'], selectedId],
          12,
          8
        ],
        'circle-stroke-width': [
          'case',
          ['==', ['get', 'id'], selectedId],
          4,
          2
        ],
        'circle-stroke-color': [
          'case',
          ['==', ['get', 'id'], selectedId],
          '#ffeb3b',
          '#fff'
        ]
      }
    });

    // Etiquetas de número de orden centrado en el punto
    this.map.addLayer({
      id: 'unclustered-point-label',
      type: 'symbol',
      source: 'clientes',
      filter: ['!', ['has', 'point_count']],
      layout: {
        'text-field': ['get', 'orden'],
        'text-size': 9,
        'text-allow-overlap': true,
        'text-ignore-placement': true
      },
      paint: {
        'text-color': '#ffffff'
      }
    });

    // 3. Mostrar distancias entre puntos (midpoints) si showSegmentDistances es true
    if (this.showSegmentDistances) {
      const midpointsFeatures = [];
      for (const recorrido of activeRecorridos) {
        const clientesValidos = recorrido.clientes.filter(c => c.lat != null && c.lng != null);
        for (let i = 0; i < clientesValidos.length - 1; i++) {
          const c1 = clientesValidos[i];
          const c2 = clientesValidos[i + 1];
          const dist = this.calcularDistanciaHaversine(c1.lat!, c1.lng!, c2.lat!, c2.lng!);
          const midLat = (c1.lat! + c2.lat!) / 2;
          const midLng = (c1.lng! + c2.lng!) / 2;

          midpointsFeatures.push({
            type: 'Feature' as const,
            properties: {
              distanceText: `${dist.toFixed(1)} km`,
              routeColor: recorrido.color || '#3b82f6'
            },
            geometry: {
              type: 'Point' as const,
              coordinates: [midLng, midLat]
            }
          });
        }
      }

      this.map.addSource('segment-midpoints', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: midpointsFeatures
        }
      });

      this.map.addLayer({
        id: 'segment-midpoint-labels',
        type: 'symbol',
        source: 'segment-midpoints',
        layout: {
          'text-field': ['get', 'distanceText'],
          'text-size': 9,
          'text-allow-overlap': false,
          'text-ignore-placement': false
        },
        paint: {
          'text-color': '#475569',
          'text-halo-color': '#ffffff',
          'text-halo-width': 2
        }
      });
    }

    // Interacción (registrar una sola vez para evitar acumulación de listeners en re-renders)
    if (!this.mapInteractionsBound) {
      this.mapInteractionsBound = true;
      this.bindMapLayerInteractions();
    }
  }

  private bindMapLayerInteractions(): void {
    this.map.on('click', 'unclustered-point', (e) => {
      const props = e.features?.[0].properties as any;
      this.lockedSelection = true;
      this.centrarEnCliente(props, false); // Evitamos re-disparar el popup desde centrarEnCliente
      this.abrirPopupCliente(props);
      this.refreshHighlightStyle();
    });

    this.map.on('mouseenter', 'unclustered-point', (e) => {
      this.map.getCanvas().style.cursor = 'pointer';
      
      if (this.lockedSelection) return;

      const props = e.features?.[0].properties as any;
      this.clienteSeleccionado = props;
      this.abrirPopupCliente(props);
      this.refreshHighlightStyle();
    });

    this.map.on('mouseleave', 'unclustered-point', () => {
      this.map.getCanvas().style.cursor = '';
      
      if (this.lockedSelection) return;

      if (this.activePopup) {
        this.activePopup.off('close', this.onPopupClose);
        this.activePopup.remove();
        this.activePopup = null;
      }
      this.clienteSeleccionado = null;
      this.refreshHighlightStyle();
    });

    this.map.on('click', 'clusters', async (e) => {
      const features = this.map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      if (!features.length) return;

      const feature = features[0];
      const clusterId = feature.properties?.['cluster_id'];
      if (clusterId == null) return;

      const source = this.map.getSource('clientes');
      if (!source || !(source instanceof maplibregl.GeoJSONSource)) return;

      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);

        // Verificar geometría
        if (feature.geometry.type !== 'Point') return;
        const coordinates = feature.geometry.coordinates;

        this.map.easeTo({
          center: coordinates as [number, number],
          zoom
        });
      } catch (err) {
        console.error('Error al expandir cluster:', err);
      }
    });

    // Interacción en aerolíneas / polilíneas (mostrar distancia al hacer hover y resaltar la línea)
    this.map.on('mouseenter', 'recorrido-lines-layer', (e: any) => {
      this.map.getCanvas().style.cursor = 'pointer';
      const features = e.features || this.map.queryRenderedFeatures(e.point, { layers: ['recorrido-lines-layer'] });
      const recorridoId = features?.[0]?.properties?.['recorridoId'];
      console.info('Polyline mouseenter:', recorridoId);
      if (recorridoId) {
        this.hoveredRouteId = recorridoId;
        this.refreshLinesStyle();
      }
    });

    this.map.on('mousemove', 'recorrido-lines-layer', (e: any) => {
      const features = e.features || this.map.queryRenderedFeatures(e.point, { layers: ['recorrido-lines-layer'] });
      if (!features || !features.length) return;

      const recorridoId = features[0].properties?.['recorridoId'];
      console.info('Polyline mousemove:', recorridoId);
      if (recorridoId && recorridoId !== this.hoveredRouteId) {
        this.hoveredRouteId = recorridoId;
        this.refreshLinesStyle();
      }

      if (this.lockedSelection) return;

      const recorrido = this.recorridos.find(r => r.id === recorridoId);
      if (!recorrido || recorrido.clientes.length < 2) return;

      const clientesValidos = recorrido.clientes.filter(c => c.lat != null && c.lng != null);
      if (clientesValidos.length < 2) return;

      const px = e.lngLat.lng;
      const py = e.lngLat.lat;

      let minDistance = Infinity;
      let closestSegmentIdx = -1;

      for (let i = 0; i < clientesValidos.length - 1; i++) {
        const c1 = clientesValidos[i];
        const c2 = clientesValidos[i + 1];
        const dist = this.obtenerDistanciaPuntoASegmento(px, py, c1.lng!, c1.lat!, c2.lng!, c2.lat!);
        if (dist < minDistance) {
          minDistance = dist;
          closestSegmentIdx = i;
        }
      }

      if (closestSegmentIdx !== -1) {
        const c1 = clientesValidos[closestSegmentIdx];
        const c2 = clientesValidos[closestSegmentIdx + 1];
        const distanciaReal = this.calcularDistanciaHaversine(c1.lat!, c1.lng!, c2.lat!, c2.lng!);

        const popupHtml = `
          <div style="font-family: 'Outfit', sans-serif; padding: 5px; color: #1e293b; min-width: 180px;">
            <div style="font-size: 11px; font-weight: 600; color: #64748b; margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: ${recorrido.color || '#3b82f6'};"></span>
              Ruta: ${recorrido.nombre}
            </div>
            <div style="font-size: 11px; margin-bottom: 2px;">
              <strong>Desde (${c1.orden}):</strong> ${c1.nombre}
            </div>
            <div style="font-size: 11px; margin-bottom: 6px;">
              <strong>Hacia (${c2.orden}):</strong> ${c2.nombre}
            </div>
            <div style="border-top: 1px solid #e2e8f0; padding-top: 4px; font-size: 12px; color: #0f172a; display: flex; align-items: center; gap: 6px;">
              <i class="fas fa-route" style="color: #10b981;"></i>
              <strong>Distancia:</strong> ${distanciaReal.toFixed(2)} km
            </div>
          </div>
        `;

        if (this.activePopup) {
          this.activePopup.off('close', this.onPopupClose);
          this.activePopup.remove();
        }

        this.activePopup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 10 })
          .setLngLat(e.lngLat)
          .setHTML(popupHtml)
          .addTo(this.map);
      }
    });

    this.map.on('mouseleave', 'recorrido-lines-layer', () => {
      this.map.getCanvas().style.cursor = '';
      this.hoveredRouteId = null;
      this.refreshLinesStyle();

      if (this.lockedSelection) return;

      if (this.activePopup) {
        this.activePopup.off('close', this.onPopupClose);
        this.activePopup.remove();
        this.activePopup = null;
      }
    });
  }

  // === INTERACCIÓN ===
  public toggleRecorrido(recorrido: Recorrido): void {
    console.info('toggleRecorrido clicked for recorrido:', recorrido.nombre, 'New state:', !recorrido.expanded);
    recorrido.expanded = !recorrido.expanded;
  }

  public toggleRouteVisibility(recorrido: Recorrido, event: Event): void {
    event.stopPropagation();
    console.info('toggleRouteVisibility clicked for recorrido:', recorrido.nombre, 'ID:', recorrido.id, 'Current visible state:', recorrido.visible !== false);
    recorrido.visible = recorrido.visible !== false ? false : true;
    console.info('New visible state:', recorrido.visible);
    
    // Si ocultamos el recorrido, cerramos el popup si correspondía a un cliente de este recorrido
    if (this.activePopup && !recorrido.visible) {
      const isClientInRoute = recorrido.clientes.some(c => c.id === this.clienteSeleccionado?.id);
      if (isClientInRoute) {
        this.activePopup.remove();
        this.activePopup = null;
        this.clienteSeleccionado = null;
      }
    }

    this.renderClusteredMarkers();
    this.ajustarCamaraAMarcadores();
  }

  public togglePolylinesVisibility(): void {
    if (this.map && this.map.getLayer('recorrido-lines-layer')) {
      const visibility = this.showPolylines ? 'visible' : 'none';
      this.map.setLayoutProperty('recorrido-lines-layer', 'visibility', visibility);
    }
  }

  public toggleSegmentDistancesVisibility(): void {
    this.renderClusteredMarkers();
  }

  public ajustarCamaraAMarcadores(): void {
    if (!this.map) return;

    const activeRecorridos = this.recorridos.filter(r => r.visible !== false);
    const allClientes = activeRecorridos
      .flatMap(r => r.clientes)
      .filter(cliente => cliente.lat != null && cliente.lng != null);

    if (allClientes.length === 0) return;

    const bounds = new maplibregl.LngLatBounds();
    allClientes.forEach(c => bounds.extend([c.lng!, c.lat!]));

    this.map.fitBounds(bounds, {
      padding: 50,
      maxZoom: 15,
      essential: true
    });
  }

  private abrirPopupCliente(cliente: Cliente): void {
    if (this.activePopup) {
      this.activePopup.off('close', this.onPopupClose);
      this.activePopup.remove();
    }

    const routeId = (cliente as any).routeId || '';
    const recorrido = this.recorridos.find(r => r.id === routeId) || this.recorridos.find(r => r.clientes.some(c => c.id === cliente.id));
    const recorridoName = recorrido?.nombre || 'Sin Recorrido';

    const popupHtml = `
      <div style="font-family: 'Outfit', sans-serif; padding: 5px; color: #1e293b; min-width: 150px;">
        <h5 style="margin: 0 0 5px 0; font-size: 13px; font-weight: 600; color: #0f172a;">${cliente.nombre}</h5>
        <p style="margin: 0; font-size: 11px; color: #64748b; display: flex; align-items: center; gap: 4px;">
          <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: ${recorrido?.color || '#3b82f6'};"></span>
          <strong>Recorrido:</strong> ${recorridoName}
        </p>
        ${cliente.pendingWorksCount ? `
          <p style="margin: 4px 0 0 0; font-size: 11px; color: #64748b; display: flex; align-items: center; gap: 4px;">
            <i class="fas fa-tasks" style="color: #3b82f6; width: 12px; text-align: center;"></i>
            <strong>Pendientes:</strong> ${cliente.pendingWorksCount}
          </p>
        ` : ''}
      </div>
    `;

    this.activePopup = new maplibregl.Popup({ closeButton: true, closeOnClick: true, offset: 10 })
      .setLngLat([cliente.lng!, cliente.lat!])
      .setHTML(popupHtml)
      .addTo(this.map);

    this.activePopup.on('close', this.onPopupClose);
  }

  private refreshHighlightStyle(): void {
    if (!this.map || !this.map.getLayer('unclustered-point')) return;
    
    const selectedId = this.clienteSeleccionado?.id || '';
    
    this.map.setPaintProperty('unclustered-point', 'circle-radius', [
      'case',
      ['==', ['get', 'id'], selectedId],
      12,
      8
    ]);
    
    this.map.setPaintProperty('unclustered-point', 'circle-stroke-width', [
      'case',
      ['==', ['get', 'id'], selectedId],
      4,
      2
    ]);
    
    this.map.setPaintProperty('unclustered-point', 'circle-stroke-color', [
      'case',
      ['==', ['get', 'id'], selectedId],
      '#ffeb3b',
      '#ffffff'
    ]);
  }

  private refreshLinesStyle(): void {
    if (!this.map || !this.map.getLayer('recorrido-lines-layer')) return;
    
    const hoveredId = this.hoveredRouteId || '';
    
    this.map.setPaintProperty('recorrido-lines-layer', 'line-width', [
      'case',
      ['==', ['get', 'recorridoId'], hoveredId],
      6,
      3
    ]);

    this.map.setPaintProperty('recorrido-lines-layer', 'line-opacity', [
      'case',
      ['==', ['get', 'recorridoId'], hoveredId],
      1.0,
      0.6
    ]);
  }

  public centrarEnCliente(cliente: Cliente, dispararPopup: boolean = true): void {
    if (cliente.lat == null || cliente.lng == null) return;

    this.lockedSelection = true;
    this.clienteSeleccionado = cliente;
    this.map.flyTo({
      center: [cliente.lng, cliente.lat],
      zoom: 14,
      essential: true
    });

    this.refreshHighlightStyle();

    if (dispararPopup) {
      this.abrirPopupCliente(cliente);
    }
  }

  private calcularDistanciaHaversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // en km
  }

  private obtenerDistanciaPuntoASegmento(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
    const dx = bx - ax;
    const dy = by - ay;
    if (dx === 0 && dy === 0) {
      return Math.sqrt((px - ax) ** 2 + (py - ay) ** 2);
    }
    
    // Proyección de P sobre el segmento AB
    const t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    const clampedT = Math.max(0, Math.min(1, t));
    
    const closestX = ax + clampedT * dx;
    const closestY = ay + clampedT * dy;
    
    return Math.sqrt((px - closestX) ** 2 + (py - closestY) ** 2);
  }

  public get activeRecorridosConColor(): { id: string; nombre: string; color: string; clientesCount: number }[] {
    return this.recorridos
      .filter(r => r.visible !== false)
      .map(r => ({
        id: r.id,
        nombre: r.nombre,
        color: r.color || '#3b82f6',
        clientesCount: r.clientes.length
      }));
  }

  public onEditionModeChange(): void {
    if (!this.isEditionMode) {
      this.clienteTemporal = null;
      if (this.marcadorTemporal) {
        this.marcadorTemporal.remove();
        this.marcadorTemporal = null;
      }
    }
  }
}
