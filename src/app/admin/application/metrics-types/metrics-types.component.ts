import { Component, OnInit, DestroyRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { MetricsTypesService } from '../../../core/services/metrics-types.service';
import { MetricTypeInterface } from '../../../core/interfaces/metric-type/metric-type.interface';
import { MessageService } from '../../../core/services/message.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-metrics-types',
  imports: [
    RouterLink,
    HeaderComponent,
    PageNavTabsComponent,
    PaginationComponent,
    FormsModule
  ],
  templateUrl: './metrics-types.component.html',
  styleUrl: './metrics-types.component.scss'
})
export class MetricsTypesComponent implements OnInit {

  //Pagination
  public page: number = 1;
  public perPage: number = 10;
  public numElements!: number;
  public searchFilter: string = "";

  // UI States
  public isLoading: boolean = false;
  public hasError: boolean = false;
  public errorMessage: string = "";
  public totalPages: number = 0;

  public metricTypes: MetricTypeInterface[] = [];
  public headerConfig: any = {
    title: "LISTA DE TIPOS DE METRICAS",
    description: "Listado de Tipos de Métricas.",
    icon: "fas fa-chart-line fa-fw"
  }
  public dataTabs: any = [
    {
      url: ['/admin/application/metric-type/new', '', ''],
      icon: "fas fa-plus fa-fw",
      title: "NUEVO TIPO DE METRICA"
    },
    {
       url: ['/admin/application/metrics-types'],
       icon: "fas fa-chart-line fa-fw",
       title: "LISTA DE TIPOS DE METRICAS"
    }
  ]

  constructor(
    private _messageService: MessageService,
    private _metricsTypesService: MetricsTypesService,
    private destroyRef: DestroyRef
  ) { }
  
  private loadMetricTypes(filter: string, page: number, perPage: number): void {
    this.isLoading = true;
    this.hasError = false;
    this.errorMessage = "";
    
    this._metricsTypesService.getMetricTypes(filter, page, perPage).subscribe({
      next: (res) => {
        this.metricTypes = res.data;
        this.numElements = res.numElements;
        this.totalPages = res.totalPages;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.hasError = true;
        this.errorMessage = err.error?.error || "Ocurrió un error al obtener los tipos de métricas.";
        this.isLoading = false;
        this.metricTypes = [];
      }
    });
  }

  ngOnInit(): void {
    this.loadMetricTypes("null", this.page, this.perPage);
  }

  public search(): void {
    this.page = 1;
    const filterVal = this.searchFilter.trim() ? this.searchFilter.trim() : "null";
    this.loadMetricTypes(filterVal, this.page, this.perPage);
  }

  public clearSearch(): void {
    this.searchFilter = "";
    this.page = 1;
    this.loadMetricTypes("null", this.page, this.perPage);
  }

  public deleteMetricType(metricType: MetricTypeInterface) {
    this._messageService.showCustomMessage({
        title: "¿Estás seguro de eliminar el Tipo de Métrica?",
        type: "question",
        text: "Estás a punto de eliminar el Tipo de Métrica.",
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: "Sí, eliminar!",
        cancelButtonText: "No, cancelar"
      },
      (result: any) => {
        if (result.value) {
          this._metricsTypesService.deleteMetricType(metricType.mety_uuid!)
            .subscribe({
              next: (response) => {
                console.info(response);
                const filterVal = this.searchFilter.trim() ? this.searchFilter.trim() : "null";
                this.loadMetricTypes(filterVal, this.page, this.perPage);
              },
              error: (error) => {
                this._messageService.error("Error", error.error.error || "Ocurrió un error al eliminar el tipo de métrica.");
              }
            });
        }
      }
    );
  }

  public goToPage(page: number): void {
    this.page = page;
    const filterVal = this.searchFilter.trim() ? this.searchFilter.trim() : "null";
    this.loadMetricTypes(filterVal, page, this.perPage);
  }
}
