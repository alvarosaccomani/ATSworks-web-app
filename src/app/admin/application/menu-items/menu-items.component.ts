import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AsyncPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { AppMenusService } from '../../../core/services/app-menus.service';
import { MenuInterface, MenuResults } from '../../../core/interfaces/menu';
import { MessageService } from '../../../core/services/message.service';

@Component({
  selector: 'app-menu-items',
  imports: [
    FormsModule,
    AsyncPipe,
    DatePipe,
    RouterLink,
    NzIconModule,
    NzSelectModule,
    HeaderComponent,
    PageNavTabsComponent,
    PaginationComponent
  ],
  templateUrl: './menu-items.component.html',
  styleUrl: './menu-items.component.scss'
})
export class MenuItemsComponent implements OnInit {

  //Pagination
  public page: number = 1;
  public perPage: number = 10;
  public numElements!: number;

  // Variables para filtros
  public searchTitle: string = "";
  public searchShowOnDashboard: string = "ALL";
  public fieldSortValue: string = "mnu_order";
  public sortValue: string = "ASC";

  public menus$!: Observable<MenuResults>;

  // Panel lateral
  public isPanelOpen: boolean = false;
  public isDetailLoading: boolean = false;
  public selectedMenu: any = null;
  
  public headerConfig: any = {
    title: "LISTA DE MENUS",
    description: "Listado de elementos de menú de la aplicación.",
    icon: "fas fa-compass fa-fw"
  }

  public dataTabs: any = [
    {
      url: ['/admin/application/menu-item', 'new'],
      icon: "fas fa-plus fa-fw",
      title: "AGREGAR MENU"
    },
    {
      url: ['/admin/application/menu-items'],
      icon: "fas fa-clipboard-list fa-fw",
      title: "LISTA DE MENUS"
    }
  ]

  constructor(
    private _messageService: MessageService,
    private _appMenusService: AppMenusService
  ) { }

  ngOnInit(): void {
    this.loadMenus();
  }

  public loadMenus(pageNumber: number = this.page): void {
    let showOnDashboard: boolean | undefined = undefined;
    if (this.searchShowOnDashboard === "YES") showOnDashboard = true;
    if (this.searchShowOnDashboard === "NO") showOnDashboard = false;

    this.menus$ = this._appMenusService.getMenus(
      this.searchTitle || undefined,
      pageNumber,
      this.perPage,
      this.fieldSortValue,
      this.sortValue,
      showOnDashboard
    );
  }

  public filter(): void {
    this.loadMenus(1);
  }

  public clearSearch(): void {
    this.searchTitle = "";
    this.searchShowOnDashboard = "ALL";
    this.loadMenus(1);
  }

  public deleteMenu(menu: MenuInterface) {
    this._messageService.showCustomMessage({
      title: "¿Estás seguro de eliminar el Menú?",
      type: "question",
      text: `Estás a punto de eliminar el menú: "${menu.mnu_title}".`,
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: "Sí, eliminar!",
      cancelButtonText: "No, cancelar"
    },
      (result: any) => {
        if (result.value) {
          this._appMenusService.deleteMenu(menu.mnu_uuid!)
            .subscribe(
              response => {
                console.info(response);
                this.loadMenus();
              },
              error => {
                this._messageService.error("Error", error.error.error || "Ocurrió un error al eliminar el menú.");
              }
            );
        }
      }
    );
  }

  public goToPage(page: number): void {
    this.page = page;
    this.loadMenus(page);
  }

  public openDetailPanel(menu: MenuInterface): void {
    if (!menu || !menu.mnu_uuid) return;
    this.isPanelOpen = true;
    this.isDetailLoading = true;
    this.selectedMenu = null;

    this._appMenusService.getMenuById(menu.mnu_uuid).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.selectedMenu = response.data;
        }
        this.isDetailLoading = false;
      },
      error: (err) => {
        console.error('Error fetching menu detail:', err);
        this.isDetailLoading = false;
        this._messageService.error("Error", "No se pudo cargar el detalle del menú.");
      }
    });
  }

  public closeDetailPanel(): void {
    this.isPanelOpen = false;
    this.selectedMenu = null;
  }
}
