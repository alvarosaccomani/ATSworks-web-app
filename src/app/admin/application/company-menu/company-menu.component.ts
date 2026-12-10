import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { MessageService } from '../../../core/services/message.service';
import { CompaniesService } from '../../../core/services/companies.service';
import { AppMenusService } from '../../../core/services/app-menus.service';
import { CompanyMenusService } from '../../../core/services/company-menus.service';

@Component({
  selector: 'app-company-menu',
  standalone: true,
  imports: [
    FormsModule,
    HeaderComponent,
    NzSelectModule
  ],
  templateUrl: './company-menu.component.html',
  styleUrl: './company-menu.component.scss',
})
export class CompanyMenuComponent {

  public selectedCmpUuid: string | null = null;
  public companies: any[] = [];
  public menus: any[] = [];
  public selectedMenuIds: Set<string> = new Set<string>();
  private initialMenuMap: Map<string, string> = new Map<string, string>(); // mnu_uuid -> cmpmnu_uuid
  public menuSearch: string = '';
  public isLoading: boolean = false;
  public headerConfig: any = {
    title: 'MENÚS POR EMPRESA',
    description: 'Configurar qué ítems del menú tiene habilitados cada empresa.',
    icon: 'fas fa-sitemap fa-fw'
  };

  constructor(
    private _route: ActivatedRoute,
    private _messageService: MessageService,
    private _companiesService: CompaniesService,
    private _appMenusService: AppMenusService,
    private _companyMenusService: CompanyMenusService
  ) { }

  ngOnInit(): void {
    this.getCompanies();
    this.getMenus();

    this._route.params.subscribe((params) => {
      if (params['cmp_uuid'] && params['cmp_uuid'] !== 'new') {
        this.selectedCmpUuid = params['cmp_uuid'];
        this.loadMenusForCompany(params['cmp_uuid']);
      }
    });
  }

  private getCompanies(): void {
    this._companiesService.getCompanies().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.companies = response.data || [];
        }
      }
    });
  }

  private getMenus(): void {
    this._appMenusService.getMenus(undefined, 1, 500).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.menus = response.data || [];
        }
      }
    });
  }

  private loadMenusForCompany(cmpUuid: string): void {
    this.selectedMenuIds.clear();
    this.initialMenuMap.clear();

    this._companyMenusService.getCompanyMenus(cmpUuid).subscribe({
      next: (response: any) => {
        if (response.success && Array.isArray(response.data)) {
          for (const cm of response.data) {
            if (cm.mnu_uuid && cm.cmpmnu_active !== false) {
              this.initialMenuMap.set(cm.mnu_uuid, cm.cmpmnu_uuid);
              this.selectedMenuIds.add(cm.mnu_uuid);
            }
          }
        }
      }
    });
  }

  public onCompanyChange(cmpUuid: string | null): void {
    if (cmpUuid) {
      this.loadMenusForCompany(cmpUuid);
    } else {
      this.selectedMenuIds.clear();
      this.initialMenuMap.clear();
    }
  }

  public get filteredMenus(): any[] {
    const term = this.menuSearch.trim().toLowerCase();
    if (!term) {
      return this.menus;
    }
    return this.menus.filter((m) =>
      m.mnu_title?.toLowerCase().includes(term) ||
      m.mnu_route?.toLowerCase().includes(term) ||
      m.mnu_description?.toLowerCase().includes(term)
    );
  }

  public isMenuSelected(mnuUuid: string): boolean {
    return this.selectedMenuIds.has(mnuUuid);
  }

  public toggleMenu(mnuUuid: string, checked: boolean): void {
    if (checked) {
      this.selectedMenuIds.add(mnuUuid);
    } else {
      this.selectedMenuIds.delete(mnuUuid);
    }
  }

  public selectAllFiltered(): void {
    for (const m of this.filteredMenus) {
      if (m.mnu_uuid) {
        this.selectedMenuIds.add(m.mnu_uuid);
      }
    }
  }

  public clearAllFiltered(): void {
    for (const m of this.filteredMenus) {
      if (m.mnu_uuid) {
        this.selectedMenuIds.delete(m.mnu_uuid);
      }
    }
  }

  public onSaveCompanyMenus(): void {
    if (!this.selectedCmpUuid) {
      this._messageService.error('Error', 'Debe seleccionar una empresa.');
      return;
    }

    const cmpUuid = this.selectedCmpUuid;
    const selectedIds = Array.from(this.selectedMenuIds);

    this.isLoading = true;
    this._companyMenusService.syncCompanyMenus(cmpUuid, selectedIds).subscribe({
      next: () => {
        this.isLoading = false;
        this.loadMenusForCompany(cmpUuid);
        this._messageService.success(
          'Información',
          'Los menús de la empresa fueron actualizados correctamente.'
        );
      },
      error: (error) => {
        this.isLoading = false;
        const msg = error?.error?.message || error?.error?.error || error?.message || 'Error al guardar los menús de la empresa.';
        this._messageService.error('Error', msg);
      }
    });
  }
}
