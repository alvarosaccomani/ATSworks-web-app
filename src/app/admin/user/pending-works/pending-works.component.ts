import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { AsyncPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { RoutesService } from '../../../core/services/routes.service';
import { WorksService } from '../../../core/services/works.service';
import { WorkStatesService } from '../../../core/services/work-states.service';
import { RouteInterface } from '../../../core/interfaces/route';
import { WorkInterface, WorkResults } from '../../../core/interfaces/work';
import { WorkStateInterface } from '../../../core/interfaces/work-state';
import { SessionService } from '../../../core/services/session.service';
import { MessageService } from '../../../core/services/message.service';
import { SharedDataService } from '../../../core/services/shared-data.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-pending-works',
  imports: [
    FormsModule,
    DatePipe,
    RouterLink,
    NzIconModule,
    NzSelectModule,
    HeaderComponent,
    PageNavTabsComponent,
    PaginationComponent
  ],
  templateUrl: './pending-works.component.html',
  styleUrl: './pending-works.component.scss'
})
export class PendingWorksComponent implements OnInit {

  private readonly destroyRef = inject(DestroyRef);

  // Pagination
  public page: number = 1;
  public perPage: number = 10;
  public numElements!: number;
  public totalPages: number = 0;

  // Variables para filtros
  public searchWorkState: string = "";
  public searchRoute: string = "Lunes";
  public fieldSortValue: string = "wrk_workdate";
  public sortValue: string = "ASC";

  public activeTab: 'pendiente' | 'reprogramar' = 'pendiente';
  public pendingStateUuid: string = "";
  public reprogramStateUuid: string = "";
  public workStates: WorkStateInterface[] = [];
  public works: WorkInterface[] = [];
  public routes: RouteInterface[] = [];

  // Selección masiva y fecha/recorrido de reprogramación
  public selectedWorkUuids: { [key: string]: boolean } = {};
  public rescheduleDate: string = "";
  public rescheduleRoute: string = "";
  public isAllSelected: boolean = false;

  public isLoading: boolean = false;
  public isLoadingRoutes: boolean = false;
  private cmp_uuid!: string;

  public headerConfig: any = {
    title: "TRABAJOS A REALIZAR",
    description: "Listado de trabajos pendientes y a recuperar/reprogramar.",
    icon: "fas fa-clipboard-list fa-fw"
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
    private _routesService: RoutesService,
    private _worksService: WorksService,
    private _workStatesService: WorkStatesService,
    private _sharedDataService: SharedDataService
  ) { }

  ngOnInit(): void {
    this.cmp_uuid = this._sessionService.getCompany().cmp_uuid;
    this.initRescheduleDate();
    this.getRoutes(this.cmp_uuid!);
    this.loadStatesAndWorks();

    this._sharedDataService.selectedCompany$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((company) => {
      if (company) {
        this.cmp_uuid = company.cmp_uuid;
        this.getRoutes(company.cmp_uuid);
        this.loadStatesAndWorks();
      }
    });
  }

  private initRescheduleDate(): void {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.rescheduleDate = this.formatDate(tomorrow);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private loadStatesAndWorks(): void {
    this.isLoading = true;
    this._workStatesService.getWorkStates(this.cmp_uuid).subscribe({
      next: (response) => {
        this.workStates = response.data || [];
        const pendingState = this.workStates.find(s => s.wrks_name === 'Pendiente');
        const reprogramState = this.workStates.find(s => s.wrks_name === 'A Recuperar/Reprogramar');

        if (pendingState) {
          this.pendingStateUuid = pendingState.wrks_uuid || '';
        }
        if (reprogramState) {
          this.reprogramStateUuid = reprogramState.wrks_uuid || '';
        }

        this.updateSearchState();
        this.loadPendingWorks();
      },
      error: (err) => {
        console.error("Error al obtener estados de trabajo:", err);
        this.isLoading = false;
      }
    });
  }

  public updateSearchState(): void {
    this.searchWorkState = this.activeTab === 'pendiente' ? this.pendingStateUuid : this.reprogramStateUuid;
    this.selectedWorkUuids = {};
    this.isAllSelected = false;
    this.rescheduleRoute = "";
  }

  public loadPendingWorks(pageNumber: number = this.page): void {
    if (!this.searchWorkState) {
      this.isLoading = false;
      return;
    }
    this.isLoading = true;
    this._worksService.getPendingWorks(
      this.cmp_uuid,
      this.searchWorkState,
      this.searchRoute,
      pageNumber,
      this.perPage,
      this.fieldSortValue,
      this.sortValue
    ).subscribe({
      next: (response: WorkResults) => {
        this.works = response.data || [];
        this.numElements = response.numElements || this.works.length;
        this.totalPages = response.totalPages || 1;
        this.selectedWorkUuids = {};
        this.isAllSelected = false;
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error al obtener trabajos pendientes:", err);
        this.isLoading = false;
      }
    });
  }

  public onTabChange(tab: 'pendiente' | 'reprogramar'): void {
    this.activeTab = tab;
    this.page = 1;
    this.updateSearchState();
    this.loadPendingWorks();
  }

  public getRoutes(cmp_uuid: string) {
    this._routesService.getRoutes(cmp_uuid).subscribe(
      (response: any) => {
        if(response.success) {
          this.isLoadingRoutes = false;
          this.routes = response.data;
        }
      },
      (error: any) => {
        console.error("Error al obtener recorridos:", error);
      }
    );
  }

  public filter(): void {
    this.loadPendingWorks();
  }

  public clearSearch(): void {
    this.searchRoute = "Lunes";
    this.loadPendingWorks();
  }

  public toggleSelectAll(): void {
    this.isAllSelected = !this.isAllSelected;
    this.works.forEach(w => {
      if (w.wrk_uuid) {
        this.selectedWorkUuids[w.wrk_uuid] = this.isAllSelected;
      }
    });
  }

  public checkSelectionState(): void {
    this.isAllSelected = this.works.length > 0 && this.works.every(w => w.wrk_uuid && this.selectedWorkUuids[w.wrk_uuid]);
  }

  public get hasSelectedWorks(): boolean {
    return Object.keys(this.selectedWorkUuids).some(key => this.selectedWorkUuids[key]);
  }

  public getSelectedWorksCount(): number {
    return Object.keys(this.selectedWorkUuids).filter(key => this.selectedWorkUuids[key]).length;
  }

  public onBulkReschedule(): void {
    const selectedIds = Object.keys(this.selectedWorkUuids).filter(key => this.selectedWorkUuids[key]);
    if (selectedIds.length === 0) {
      this._messageService.warning("Información", "Por favor seleccione al menos un trabajo.");
      return;
    }
    if (!this.rescheduleDate) {
      this._messageService.warning("Información", "Por favor seleccione una fecha válida de reprogramación.");
      return;
    }

    let swalText = `Por favor ingrese un comentario o motivo para reprogramar los ${selectedIds.length} trabajos seleccionados a la fecha ${this.rescheduleDate}`;
    if (this.rescheduleRoute) {
      swalText += ` y al recorrido "${this.rescheduleRoute}"`;
    }
    swalText += ':';

    Swal.fire({
      title: 'Reprogramar Selección',
      text: swalText,
      input: 'text',
      inputPlaceholder: 'Escribí el motivo acá...',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      background: '#1e293b',
      color: '#ffffff',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return '¡El comentario es obligatorio!';
        }
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const comment = result.value.trim();
        this.isLoading = true;

        const updateRequests = selectedIds.map(id => {
          const work = this.works.find(w => w.wrk_uuid === id);
          const payload = {
            ...work,
            wrks_uuid: this.pendingStateUuid, // Vuelve a Pendiente
            wrk_workdate: new Date(this.rescheduleDate),
            wrk_route: this.rescheduleRoute ? this.rescheduleRoute : work?.wrk_route,
            wrkh_comment: comment
          };
          return this._worksService.updateWork(payload);
        });

        forkJoin(updateRequests).subscribe({
          next: () => {
            this._messageService.success("Éxito", `Se reprogramaron correctamente los ${selectedIds.length} trabajos seleccionados.`);
            this.loadPendingWorks(1);
          },
          error: (err) => {
            console.error("Error al reprogramar trabajos:", err);
            this._messageService.error("Error", "Ocurrió un error al reprogramar los trabajos.");
            this.isLoading = false;
          }
        });
      }
    });
  }

  public deleteWork(work: WorkInterface) {
    this._messageService.showCustomMessage({
        title: "¿Estás seguro de eliminar el Trabajo?",
        type: "question",
        text: "Estás a punto de eliminar el Trabajo.",
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: "Sí, eliminar!",
        cancelButtonText: "No, cancelar"
      },
      (result: any) => {
        if (result.value) {
          this._worksService.deleteWork(work.cmp_uuid!, work.wrk_uuid!)
            .subscribe({
              next: () => {
                this._messageService.success("Eliminado", "El trabajo fue eliminado.");
                this.loadPendingWorks();
              },
              error: (error) => {
                this._messageService.error("Error", error.error.error || "Ocurrió un error al eliminar el trabajo.");
              }
            });
        }
      }
    );
  }

  public goToPage(page: number): void {
    this.page = page;
    this.loadPendingWorks(page);
  }
}
