import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { WorksService } from '../../../core/services/works.service';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { WorkStatesService } from '../../../core/services/work-states.service';
import { SessionService } from '../../../core/services/session.service';
import { MessageService } from '../../../core/services/message.service';
import { SharedDataService } from '../../../core/services/shared-data.service';
import { SettingsStateService } from '../../../core/services/settings-state.service';
import { WorkInterface, WorkResults } from '../../../core/interfaces/work';

@Component({
  selector: 'app-works-order',
  imports: [
    FormsModule,
    DatePipe,
    HeaderComponent,
    PageNavTabsComponent
  ],
  templateUrl: './works-order.component.html',
  styleUrl: './works-order.component.scss',
})
export class WorksOrderComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  public works: WorkInterface[] = [];
  public isLoading: boolean = false;
  public searchDate: string = '';
  public loadedDate: string = '';
  private cmp_uuid!: string;
  private pendingStateUuid: string = '';

  public headerConfig: any = {
    title: "ORDENAMIENTO DE TRABAJOS",
    description: "Definir el orden de ejecución para los trabajos pendientes de un día.",
    icon: "fas fa-sort-amount-down fa-fw"
  };

  public dataTabs: any = [
    {
      url: ['/admin/user/work','new'],
      icon: "fas fa-plus fa-fw",
      title: "NUEVO TRABAJO"
    },
    {
      url: ['/admin/user/works'],
      icon: "fas fa-clipboard-list fa-fw",
      title: "LISTA DE TRABAJOS"
    },
    {
      url: ['/admin/user/pending-works'],
      icon: "fas fa-hand-holding-usd fa-fw",
      title: "TRABAJOS A REALIZAR"
    },
    {
      url: ['/admin/user/work-schedule'],
      icon: "fas fa-calendar fa-fw",
      title: "CALENDARIO DE TRABAJOS"
    },
    {
      url: ['/admin/user/works-order'],
      icon: "fas fa-sort-amount-down fa-fw",
      title: "ORDENAR TRABAJOS"
    }
  ];

  constructor(
    private _sessionService: SessionService,
    private _messageService: MessageService,
    private _worksService: WorksService,
    private _workStatesService: WorkStatesService,
    private _sharedDataService: SharedDataService,
    private _settingsState: SettingsStateService
  ) { }

  ngOnInit(): void {
    this.cmp_uuid = this._sessionService.getCompany().cmp_uuid;
    this.initDate();
    this.getPendingStateUuidAndLoad();

    this._sharedDataService.selectedCompany$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((company) => {
      if (company) {
        this.cmp_uuid = company.cmp_uuid;
        this.initDate();
        this.loadedDate = '';
        this.works = [];
        this.getPendingStateUuidAndLoad();
      }
    });
  }

  private initDate(): void {
    const hoy = new Date();
    this.searchDate = this.formatDate(hoy);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private getPendingStateUuidAndLoad(): void {
    this.isLoading = true;
    this._workStatesService.getWorkStates(this.cmp_uuid).subscribe({
      next: (response) => {
        const pendingState = response.data?.find(s => s.wrks_name === 'Pendiente');
        if (pendingState) {
          this.pendingStateUuid = pendingState.wrks_uuid || '';
          this.getWorks();
        } else {
          this.isLoading = false;
          this._messageService.error("Error", "No se encontró el estado 'Pendiente' en la configuración de la empresa.");
        }
      },
      error: (err) => {
        console.error("Error al obtener los estados de trabajo:", err);
        this.isLoading = false;
      }
    });
  }

  public getWorks(): void {
    if (!this.searchDate || !this.pendingStateUuid) {
      this.isLoading = false;
      return;
    }
    this.isLoading = true;
    this._worksService.getWorks(
      this.cmp_uuid,
      this.searchDate,
      this.searchDate,
      undefined,
      this.pendingStateUuid,
      1,
      100,
      'wrk_order',
      'ASC'
    ).subscribe({
      next: (response: WorkResults) => {
        this.works = response.data || [];
        this.loadedDate = this.searchDate;
        this.isLoading = false;
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
      }
    });
  }

  public clearSearch(): void {
    this.initDate();
    this.loadedDate = '';
    this.works = [];
    this.getPendingStateUuidAndLoad();
  }

  public moveUp(index: number): void {
    if (index > 0) {
      const temp = this.works[index];
      this.works[index] = this.works[index - 1];
      this.works[index - 1] = temp;
      this.reassignOrderValues();
    }
  }

  public moveDown(index: number): void {
    if (index < this.works.length - 1) {
      const temp = this.works[index];
      this.works[index] = this.works[index + 1];
      this.works[index + 1] = temp;
      this.reassignOrderValues();
    }
  }

  private reassignOrderValues(): void {
    this.works.forEach((work, index) => {
      work.wrk_order = index + 1;
    });
  }

  public onSaveOrder(): void {
    if (this.works.length === 0 || !this.searchDate) {
      return;
    }
    this.isLoading = true;
    const orders = this.works.map(w => ({
      wrk_uuid: w.wrk_uuid!,
      wrk_order: w.wrk_order!
    }));
    this._worksService.updateWorksOrder(this.cmp_uuid, orders).subscribe({
      next: (response: any) => {
        if (response.success) {
          this._messageService.success("Éxito", "El orden de los trabajos se ha guardado correctamente.");
          this.getWorks();
        } else {
          this._messageService.error("Error", response.message || "Ocurrió un error al guardar los cambios.");
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error(err);
        this._messageService.error("Error", err.error?.error || "Ocurrió un error al guardar los cambios.");
        this.isLoading = false;
      }
    });
  }

  public getDayName(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return '';
    const date = new Date(Date.UTC(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])));
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[date.getUTCDay()];
  }

  public get isTpsEnabled(): boolean {
    return this._settingsState.getBooleanSetting('ALLOW_TPS_ORDER', false);
  }

  public sortByTps(): void {
    if (this.works.length < 3) {
      this._messageService.warning("Información", "Se necesitan al menos 3 trabajos con coordenadas para optimizar la ruta.");
      return;
    }

    this.isLoading = true;

    // 1. Asociamos coordenadas y filtramos
    const locatable = this.works.filter(w => {
      const lat = w.wrk_lat ?? w.adr?.adr_lat;
      const lng = w.wrk_lng ?? w.adr?.adr_lng;
      return lat !== null && lat !== undefined && lng !== null && lng !== undefined;
    });

    const nonLocatable = this.works.filter(w => {
      const lat = w.wrk_lat ?? w.adr?.adr_lat;
      const lng = w.wrk_lng ?? w.adr?.adr_lng;
      return lat === null || lat === undefined || lng === null || lng === undefined;
    });

    if (locatable.length < 2) {
      this.isLoading = false;
      this._messageService.warning("Optimización cancelada", "No hay suficientes trabajos con coordenadas válidas para calcular distancias.");
      return;
    }

    // 2. Vecino Más Cercano (Nearest Neighbor Heuristic TSP)
    const optimized: WorkInterface[] = [];
    let unvisited = [...locatable];

    // Empezamos con el primer trabajo
    let current = unvisited.shift()!;
    optimized.push(current);

    const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const R = 6371; // Radio de la Tierra en km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    };

    while (unvisited.length > 0) {
      const currLat = current.wrk_lat ?? current.adr?.adr_lat!;
      const currLng = current.wrk_lng ?? current.adr?.adr_lng!;
      
      let nearestIdx = 0;
      let minDist = Infinity;

      for (let i = 0; i < unvisited.length; i++) {
        const targetLat = unvisited[i].wrk_lat ?? unvisited[i].adr?.adr_lat!;
        const targetLng = unvisited[i].wrk_lng ?? unvisited[i].adr?.adr_lng!;
        const dist = getDistance(currLat, currLng, targetLat, targetLng);
        if (dist < minDist) {
          minDist = dist;
          nearestIdx = i;
        }
      }

      current = unvisited.splice(nearestIdx, 1)[0];
      optimized.push(current);
    }

    // Unimos los optimizados con los que no tienen ubicación al final
    this.works = [...optimized, ...nonLocatable];
    this.reassignOrderValues();
    this.isLoading = false;

    this._messageService.success("Optimizado", `Se optimizó la secuencia de ${locatable.length} trabajos geolocalizados.`);
  }
}
