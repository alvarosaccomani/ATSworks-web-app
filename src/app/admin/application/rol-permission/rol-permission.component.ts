import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { PageNavTabsComponent } from '../../../shared/components/page-nav-tabs/page-nav-tabs.component';
import { RolPermissionInterface } from '../../../core/interfaces/rol-permission';
import { RolInterface } from '../../../core/interfaces/rol';
import { PermissionInterface } from '../../../core/interfaces/permission/permission.interface';
import { SessionService } from '../../../core/services/session.service';
import { MessageService } from '../../../core/services/message.service';
import { RolPermissionsService } from '../../../core/services/rol-permissions.service';
import { RolesService } from '../../../core/services/roles.service';
import { PermissionsService } from '../../../core/services/permissions.service';
import { NzSelectModule } from 'ng-zorro-antd/select';

@Component({
  selector: 'app-rol-permission',
  standalone: true,
  imports: [
    FormsModule,
    HeaderComponent,
    PageNavTabsComponent,
    NzSelectModule
  ],
  templateUrl: './rol-permission.component.html',
  styleUrl: './rol-permission.component.scss'
})
export class RolPermissionComponent {

  public rolPermission!: RolPermissionInterface;
  public roles: RolInterface[] = [];
  public permissions: PermissionInterface[] = [];
  public selectedPermissionIds: Set<string> = new Set<string>();
  private initialPermissionIds: Set<string> = new Set<string>();
  public permissionSearch: string = '';
  public isLoading: boolean = false;
  public headerConfig: any = {};
  public dataTabs: any = [
    {
      url: ['/admin/application/rol-permission', 'new', ''],
      icon: "fas fa-plus fa-fw",
      title: "AGREGAR PERMISO DE ROL"
    },
    {
       url: ['/admin/application/rol-permissions'],
       icon: "fas fa-clipboard-list fa-fw",
       title: "LISTA DE PERMISOS DE ROLES"
    }
  ]

  constructor(
    private _route: ActivatedRoute,
    private _router: Router,
    private _sessionService: SessionService,
    private _messageService: MessageService,
    private _rolPermissionsService: RolPermissionsService,
    private _rolesService: RolesService,
    private _permissionsService: PermissionsService
  ) {
    this.isLoading = false;
    this.rolPermissionInit();
  }

  ngOnInit(): void {
    this.getRoles();
    this.getPermissions();

    this._route.params.subscribe( (params) => {
      if(params['rol_uuid'] && params['rol_uuid'] != 'new') {
        this.headerConfig = {
          title: "ACTUALIZAR PERMISO DE ROL",
          description: "Ficha para actualizar los Permisos de un Rol.",
          icon: "fas fa-sync-alt fa-fw"
        }
        this.rolPermission.rol_uuid = params['rol_uuid'];
        this.loadPermissionsForRol(params['rol_uuid']);
      } else {
        this.headerConfig = {
          title: "AGREGAR PERMISO DE ROL",
          description: "Ficha para agregar Permisos a un Rol.",
          icon: "fas fa-plus fa-fw"
        }
      }
    });
  }

  public rolPermissionInit(): void {
    this.rolPermission = {
      rol_uuid: null,
      rol: null,
      per_uuid: null,
      per: null,
      rolper_createdat: null,
      rolper_updatedat: null
    };
    this.selectedPermissionIds.clear();
    this.initialPermissionIds.clear();
    this.permissionSearch = '';
  }
  
  private getRoles() {
    this._rolesService.getRoles().subscribe(
      (response: any) => {
        if(response.success) {
          console.info(response.data);
          this.roles = response.data;
        } else {
          //this.status = 'error'
        }
      },
      (error: any) => {
        let errorMessage = <any>error;

        if(errorMessage != null) {
          //this.status = 'error'
        }
      }
    )
  }

  private getPermissions() {
    this._permissionsService.getPermissions().subscribe(
      (response: any) => {
        if(response.success) {
          console.info(response.data);
          this.permissions = response.data;
        } else {
          //this.status = 'error'
        }
      },
      (error: any) => {
        let errorMessage = <any>error;

        if(errorMessage != null) {
          //this.status = 'error'
        }
      }
    )
  }

  private loadPermissionsForRol(rolUuid: string): void {
    this.selectedPermissionIds.clear();
    this.initialPermissionIds.clear();

    this._rolPermissionsService.getRolPermissions('null').subscribe(
      (response: any) => {
        if(response.success && Array.isArray(response.data)) {
          const rolPerms = response.data.filter((rp: RolPermissionInterface) => rp.rol_uuid === rolUuid);
          for (const rp of rolPerms) {
            if (rp.per_uuid) {
              this.initialPermissionIds.add(rp.per_uuid);
              this.selectedPermissionIds.add(rp.per_uuid);
            }
          }
        }
      }
    );
  }

  public onRolChange(selectedValue: string | null): void {
    if (selectedValue) {
      this.loadPermissionsForRol(selectedValue);
    } else {
      this.selectedPermissionIds.clear();
      this.initialPermissionIds.clear();
    }
  }

  public get filteredPermissions(): PermissionInterface[] {
    const term = this.permissionSearch.trim().toLowerCase();
    if (!term) {
      return this.permissions;
    }
    return this.permissions.filter((p) =>
      p.per_slug?.toLowerCase().includes(term) ||
      p.per_description?.toLowerCase().includes(term)
    );
  }

  public isPermissionSelected(perUuid: string): boolean {
    return this.selectedPermissionIds.has(perUuid);
  }

  public togglePermission(perUuid: string, checked: boolean): void {
    if (checked) {
      this.selectedPermissionIds.add(perUuid);
    } else {
      this.selectedPermissionIds.delete(perUuid);
    }
  }

  public selectAllFiltered(): void {
    for (const p of this.filteredPermissions) {
      if (p.per_uuid) {
        this.selectedPermissionIds.add(p.per_uuid);
      }
    }
  }

  public clearAllFiltered(): void {
    for (const p of this.filteredPermissions) {
      if (p.per_uuid) {
        this.selectedPermissionIds.delete(p.per_uuid);
      }
    }
  }

  private validate(): boolean {
    if(!this.rolPermission.rol_uuid || this.rolPermission.rol_uuid === 'new') {
      this._messageService.error(
        "Error",
        "El rol no puede estar vacio."
      );
      return false;
    }

    return true;
  }

  public onSaveRolPermission(): void {
    if (!this.validate()) {
      return;
    }

    const rolUuid = this.rolPermission.rol_uuid!;
    const toAdd = Array.from(this.selectedPermissionIds).filter((id) => !this.initialPermissionIds.has(id));
    const toRemove = Array.from(this.initialPermissionIds).filter((id) => !this.selectedPermissionIds.has(id));

    if (toAdd.length === 0 && toRemove.length === 0) {
      this._messageService.info("Información", "No hay cambios para guardar.");
      return;
    }

    const requests: Observable<any>[] = [
      ...toAdd.map((per_uuid) => this._rolPermissionsService.saveRolPermission({ rol_uuid: rolUuid, per_uuid })),
      ...toRemove.map((per_uuid) => this._rolPermissionsService.deleteRolPermission(rolUuid, per_uuid))
    ];

    this.isLoading = true;
    forkJoin(requests).subscribe({
      next: () => {
        this.isLoading = false;
        this._messageService.success(
          "Información",
          "Los permisos del rol fueron actualizados correctamente.",
          () => {
            this._router.navigate(['/admin/application/rol-permissions']);
          }
        );
      },
      error: (error) => {
        this.isLoading = false;
        const msg = error?.error?.error || error?.message || "Error al guardar los permisos del rol.";
        this._messageService.error("Error", msg);
      }
    });
  }
}
