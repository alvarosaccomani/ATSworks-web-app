import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { ResourcesModulesService } from '../../../core/services/resources-modules.service';
import { ResourceModuleInterface } from '../../../core/interfaces/resource-module';
import { MessageService } from '../../../core/services/message.service';

@Component({
  selector: 'app-resources-modules',
  imports: [
    RouterLink,
    HeaderComponent,
    PageNavTabsComponent,
    PaginationComponent,
    FormsModule
  ],
  templateUrl: './resources-modules.component.html',
  styleUrl: './resources-modules.component.scss',
})
export class ResourcesModulesComponent implements OnInit {

  // Pagination
  public page: number = 1;
  public perPage: number = 10;
  public numElements!: number;
  public searchFilter: string = "";

  // UI States
  public isLoading: boolean = false;
  public hasError: boolean = false;
  public errorMessage: string = "";
  public totalPages: number = 0;

  public resourceModules: ResourceModuleInterface[] = [];
  public headerConfig: any = {
    title: "LISTA DE MÓDULOS DE RECURSOS",
    description: "Listado de Módulos de Recursos del Sistema.",
    icon: "fas fa-cubes fa-fw"
  }
  public dataTabs: any = [
    {
      url: ['/admin/application/resource-module', 'new'],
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
    private _messageService: MessageService,
    private _resourcesModulesService: ResourcesModulesService
  ) { }

  ngOnInit(): void {
    this.loadResourcesModules("null", this.page, this.perPage);
  }

  private loadResourcesModules(filter: string, page: number, perPage: number): void {
    this.isLoading = true;
    this.hasError = false;
    this.errorMessage = "";

    this._resourcesModulesService.getResourcesModules(filter, page, perPage).subscribe({
      next: (res) => {
        this.resourceModules = res.data;
        this.numElements = res.numElements;
        this.totalPages = res.totalPages;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.hasError = true;
        this.errorMessage = err.error?.error || "Ocurrió un error al obtener los módulos de recursos.";
        this.isLoading = false;
        this.resourceModules = [];
      }
    });
  }

  public search(): void {
    this.page = 1;
    const filterVal = this.searchFilter.trim() ? this.searchFilter.trim() : "null";
    this.loadResourcesModules(filterVal, this.page, this.perPage);
  }

  public clearSearch(): void {
    this.searchFilter = "";
    this.page = 1;
    this.loadResourcesModules("null", this.page, this.perPage);
  }

  public deleteResourceModule(resourceModule: ResourceModuleInterface): void {
    this._messageService.showCustomMessage({
        title: "¿Estás seguro de eliminar el Módulo de Recurso?",
        type: "question",
        text: "Estás a punto de eliminar el Módulo de Recurso.",
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: "Sí, eliminar!",
        cancelButtonText: "No, cancelar"
      },
      (result: any) => {
        if (result.value) {
          this._resourcesModulesService.deleteResourceModule(resourceModule.remo_uuid!)
            .subscribe({
              next: (response) => {
                console.info(response);
                const filterVal = this.searchFilter.trim() ? this.searchFilter.trim() : "null";
                this.loadResourcesModules(filterVal, this.page, this.perPage);
              },
              error: (err) => {
                this._messageService.error("Error", err.error?.error || "Ocurrió un error al eliminar el módulo de recurso.");
              }
            });
        }
      }
    );
  }

  public goToPage(page: number): void {
    this.page = page;
    const filterVal = this.searchFilter.trim() ? this.searchFilter.trim() : "null";
    this.loadResourcesModules(filterVal, page, this.perPage);
  }
}
