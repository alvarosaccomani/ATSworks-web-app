import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { MessageService } from '../../../core/services/message.service';
import { ResourceModuleInterface } from '../../../core/interfaces/resource-module';
import { ResourcesModulesService } from '../../../core/services/resources-modules.service';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-resource-module',
  imports: [
    FormsModule,
    HeaderComponent,
    PageNavTabsComponent,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzIconModule
  ],
  templateUrl: './resource-module.component.html',
  styleUrl: './resource-module.component.scss'
})
export class ResourceModuleComponent implements OnInit {

  public resourceModule!: ResourceModuleInterface;
  public isLoading: boolean = false;
  public headerConfig: any = {};
  public dataTabs: any = [
    {
      url: ['/admin/application/resource-module/new', '', ''],
      icon: "fas fa-plus fa-fw",
      title: "NUEVO MÓDULO"
    },
    {
       url: ['/admin/application/resources-modules'],
       icon: "fas fa-cubes fa-fw",
       title: "LISTA DE MÓDULOS"
    }
  ] 

  constructor(
    private _router: Router,
    private _route: ActivatedRoute,
    private _location: Location,
    private _messageService: MessageService,
    private _resourcesModulesService: ResourcesModulesService
  ) {
    this.isLoading = false;
    this.resourceModuleInit();
  }

  ngOnInit(): void {
    this._route.params.subscribe( (params) => {
      if(params['remo_uuid'] && params['remo_uuid'] != 'new') {
        this.headerConfig = {
          title: "ACTUALIZAR MÓDULO",
          description: "Ficha para actualizar un Módulo de Recurso.",
          icon: "fas fa-sync-alt fa-fw"
        }
        this.resourceModule.remo_uuid = params['remo_uuid'];
        this.getResourceModuleById(params['remo_uuid']);
      } else {
        this.headerConfig = {
          title: "NUEVO MÓDULO",
          description: "Ficha para agregar un Módulo de Recurso.",
          icon: "fas fa-plus fa-fw"
        }
      }
    });
  }

  public resourceModuleInit(): void {
    this.resourceModule = {
      remo_uuid: 'new',
      remo_name: null,
      remo_description: null,
      remo_createdat: null,
      remo_updatedat: null
    }   
  }

  private getResourceModuleById(remo_uuid: string): void {
    this._resourcesModulesService.getResourceModuleById(remo_uuid).subscribe({
      next: (response: any) => {
        if(response.success) {
          console.info(response.data);
          this.resourceModule = response.data;
        }
      },
      error: (err: any) => {
        console.error(err);
      }
    });
  }

  private validate(): boolean {
    if(!this.resourceModule.remo_name) {
      this._messageService.error(
        "Error", 
        "El nombre del módulo no puede estar vacío."
      );
      return false;
    }
    if(this.resourceModule.remo_name.length > 100) {
      this._messageService.error(
        "Error", 
        "El nombre del módulo no puede superar los 100 caracteres."
      );
      return false;
    }

    return true;
  }

  private async updateResourceModule(formItem: NgForm): Promise<void> {
    this.isLoading = true;
    this._resourcesModulesService.updateResourceModule(this.resourceModule.remo_uuid!, formItem.form.value).subscribe({
      next: (response) => {
        if(response.success) {
          this.isLoading = false;
          this._messageService.success(
            "Información", 
            "El Módulo de Recurso fue actualizado correctamente.",
            () => {
              this._router.navigate(['/admin/application/resources-modules']);
            }
          );
        } else {
          this.isLoading = false;
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
        this._messageService.error("Error", err.error?.error || "Error al actualizar el módulo de recurso.");
      }
    });
  }

  private async insertResourceModule(formItem: NgForm): Promise<void> {
    this.isLoading = true;
    this._resourcesModulesService.createResourceModule(formItem.form.value).subscribe({
      next: (response) => {
        if(response.success) {
          this.isLoading = false;
          this._messageService.success(
            "Información", 
            "El Módulo de Recurso fue agregado correctamente.",
            () => {
              this._router.navigate(['/admin/application/resources-modules']);
            }
          );
        } else {
          this.isLoading = false;
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error(err);
        this._messageService.error("Error", err.error?.error || "Error al agregar el módulo de recurso.");
      }
    });
  }

  public onSaveResourceModule(formItem: NgForm): void {
    if(this.validate()) {
      if(this.resourceModule.remo_uuid && this.resourceModule.remo_uuid != 'new') {
        this.updateResourceModule(formItem);
      } else {
        this.insertResourceModule(formItem);
      }
    }
  }

  public goBack(): void {
    this._location.back();
  }
}
