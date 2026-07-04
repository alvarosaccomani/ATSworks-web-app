import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { MessageService } from '../../../core/services/message.service';
import { MetricTypeInterface } from '../../../core/interfaces/metric-type/metric-type.interface';
import { MetricsTypesService } from '../../../core/services/metrics-types.service';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';

@Component({
  selector: 'app-metric-type',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    PageNavTabsComponent,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzIconModule,
    NzSelectModule
  ],
  templateUrl: './metric-type.component.html',
  styleUrl: './metric-type.component.scss'
})
export class MetricTypeComponent implements OnInit {

  public metricType!: MetricTypeInterface;
  public isLoading: boolean = false;
  public headerConfig: any = {};
  public dataTabs: any = [
    {
      url: ['/admin/application/metric-type', 'new'],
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
    private _router: Router,
    private _route: ActivatedRoute,
    private _location: Location,
    private _messageService: MessageService,
    private _metricsTypesService: MetricsTypesService
  ) {
    this.isLoading = false;
    this.metricTypeInit();
  }

  ngOnInit(): void {
    this._route.params.subscribe((params) => {
      if(params['mety_uuid'] && params['mety_uuid'] != 'new') {
        this.headerConfig = {
          title: "ACTUALIZAR TIPO DE METRICA",
          description: "Ficha para actualizar un Tipo de Métrica.",
          icon: "fas fa-sync-alt fa-fw"
        }
        this.metricType.mety_uuid = params['mety_uuid'];
        this.getMetricTypeById(params['mety_uuid']);
      } else {
        this.headerConfig = {
          title: "NUEVO TIPO DE METRICA",
          description: "Ficha para agregar un Tipo de Métrica.",
          icon: "fas fa-plus fa-fw"
        }
      }
    });
  }

  public metricTypeInit(): void {
    this.metricType = {
      mety_uuid: 'new',
      mety_cod: null,
      mety_name: null,
      mety_description: null,
      mety_active: true,
      mety_createdat: null,
      mety_updatedat: null
    }   
  }

  private getMetricTypeById(mety_uuid: string): void {
    this._metricsTypesService.getMetricTypeById(mety_uuid).subscribe({
      next: (response: any) => {
        if(response.success) {
          console.info(response.data);
          this.metricType = response.data;
        }
      },
      error: (error: any) => {
        console.error(error);
      }
    });
  }

  private validate(): boolean {
    if(!this.metricType.mety_cod) {
      this._messageService.error(
        "Error", 
        "El código del tipo de métrica no puede estar vacío."
      );
      return false;
    }
    if(!this.metricType.mety_name) {
      this._messageService.error(
        "Error", 
        "El nombre del tipo de métrica no puede estar vacío."
      );
      return false;
    }
    if(this.metricType.mety_name.length > 100) {
      this._messageService.error(
        "Error", 
        "El nombre del tipo de métrica no puede superar los 100 caracteres."
      );
      return false;
    }

    return true;
  }

  private async updateMetricType(formMetricType: NgForm): Promise<void> {
    this.isLoading = true;
    const body = { ...formMetricType.form.value, mety_uuid: this.metricType.mety_uuid };
    this._metricsTypesService.updateMetricType(this.metricType.mety_uuid!, body).subscribe({
      next: (response) => {
        if(response.success) {
          this.isLoading = false;
          this._messageService.success(
            "Información", 
            "El tipo de métrica fue actualizado correctamente.",
            () => {
              this._router.navigate(['/admin/application/metrics-types']);
            }
          );
        } else {
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error(error);
        this._messageService.error(
          "Error", 
          error.error?.error || "Ocurrió un error al actualizar el tipo de métrica."
        );
      }
    });
  }

  private async insertMetricType(formMetricType: NgForm): Promise<void> {
    this.isLoading = true;
    this._metricsTypesService.createMetricType(formMetricType.form.value).subscribe({
      next: (response) => {
        if(response.success) {
          this.isLoading = false;
          this._messageService.success(
            "Información", 
            "El tipo de métrica fue agregado correctamente.",
            () => {
              this._router.navigate(['/admin/application/metrics-types']);
            }
          );
        } else {
          this.isLoading = false;
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error(error);
        this._messageService.error(
          "Error", 
          error.error?.error || "Ocurrió un error al guardar el tipo de métrica."
        );
      }
    });
  }

  public onSaveMetricType(formMetricType: NgForm): void {
    if(this.validate()) {
      if(this.metricType.mety_uuid && this.metricType.mety_uuid != 'new') {
        this.updateMetricType(formMetricType);
      } else {
        this.insertMetricType(formMetricType);
      }
    }
  }

  public goBack(): void {
    this._location.back();
  }

}
