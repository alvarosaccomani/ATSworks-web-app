import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { NzCardModule } from 'ng-zorro-antd/card';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzTagModule } from 'ng-zorro-antd/tag';

import { UserRolesCompanySettingsService } from '../../../core/services/user-roles-company-settings.service';
import { RolesService } from '../../../core/services/roles.service';
import { MessageService } from '../../../core/services/message.service';
import { UserRolCompanySettingInterface } from '../../../core/interfaces/user-rol-company-setting';

@Component({
  selector: 'app-user-roles-company-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzCardModule,
    NzSwitchModule,
    NzSelectModule,
    NzInputModule,
    NzInputNumberModule,
    NzDividerModule,
    NzButtonModule,
    NzSpaceModule,
    NzIconModule,
    NzSpinModule,
    NzListModule,
    NzTagModule
  ],
  templateUrl: './user-roles-company-settings.component.html',
  styleUrl: './user-roles-company-settings.component.scss',
})
export class UserRolesCompanySettingsComponent implements OnInit {

  public settings: UserRolCompanySettingInterface[] = [];
  public groupedSettings: { groupName: string, items: UserRolCompanySettingInterface[] }[] = [];
  public isLoading: boolean = true;
  public roleName: string = '';
  private cmp_uuid: string = '';
  private usr_uuid: string = '';
  private rol_uuid: string = '';

  constructor(
    private _route: ActivatedRoute,
    private _settingsService: UserRolesCompanySettingsService,
    private _rolesService: RolesService,
    private _messageService: MessageService,
    private _location: Location
  ) { }

  ngOnInit(): void {
    this._route.params.subscribe(params => {
      this.cmp_uuid = params['cmp_uuid'];
      this.usr_uuid = params['usr_uuid'];
      this.rol_uuid = params['rol_uuid'];
      if (this.cmp_uuid && this.usr_uuid && this.rol_uuid) {
        this.loadSettings();
      }
    });
  }

  private loadSettings(): void {
    this.isLoading = true;
    
    this._rolesService.getRolById(this.rol_uuid).subscribe({
      next: (roleResponse) => {
        this.roleName = roleResponse?.success && roleResponse.data ? roleResponse.data.rol_name : '';
        this.fetchDbSettings();
      },
      error: (err) => {
        console.error('Error al obtener rol:', err);
        this.roleName = '';
        this.fetchDbSettings();
      }
    });
  }

  private fetchDbSettings(): void {
    this._settingsService.getUserRolesCompanySettings(this.cmp_uuid, this.usr_uuid, this.rol_uuid).subscribe({
      next: (response) => {
        const dbSettings: UserRolCompanySettingInterface[] = response?.data || [];
        this.mergeSettings(dbSettings);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar settings de rol/usuario:', err);
        this.mergeSettings([]);
        this.isLoading = false;
      }
    });
  }

  private mergeSettings(dbSettings: UserRolCompanySettingInterface[]): void {
    const DTP_UUIDS = {
      BOOLEAN: 'c41b4853-bb62-4889-8866-d77c99689f1f',
      STRING: '680fd25d-d138-408a-8929-693893c0e722',
      INTEGER: 'a7e15110-814e-4a3c-a97e-a2a24248757b',
      FLOAT: '23e5b636-03a9-4601-99ef-393b0ce838b6',
      ARRAY: '2d17ccdf-4890-4c02-8f50-d6ce20f072bf'
    };

    const schema = this.getSettingsSchema(this.roleName);
    this.settings = schema.map(schemaItem => {
      const existing = dbSettings.find(db => db.usrrolcmpset_key === schemaItem.usrrolcmpset_key);

      if (existing) {
        const dbDtpUuid = existing.dtp_uuid ? existing.dtp_uuid.trim() : '';
        let frontendDataType = 'string';

        if (dbDtpUuid === DTP_UUIDS.BOOLEAN) {
          frontendDataType = 'boolean';
        } else if (dbDtpUuid === DTP_UUIDS.ARRAY) {
          frontendDataType = 'select';
        } else if (dbDtpUuid === DTP_UUIDS.INTEGER || dbDtpUuid === DTP_UUIDS.FLOAT) {
          frontendDataType = 'number';
        } else if (dbDtpUuid === DTP_UUIDS.STRING) {
          frontendDataType = existing.usrrolcmpset_key.toUpperCase().includes('COLOR') ? 'color' : 'string';
        }

        return {
          ...existing,
          dtp_uuid: frontendDataType,
          usrrolcmpset_parameter: schemaItem.usrrolcmpset_parameter,
          usrrolcmpset_description: schemaItem.usrrolcmpset_description,
          usrrolcmpset_group: schemaItem.usrrolcmpset_group,
          usrrolcmpset_options: schemaItem.usrrolcmpset_options
        };
      }

      return { ...schemaItem };
    });

    this.groupSettingsByCategory();
  }

  private groupSettingsByCategory(): void {
    const groupsMap = new Map<string, UserRolCompanySettingInterface[]>();

    for (const setting of this.settings) {
      const group = setting.usrrolcmpset_group || 'General';
      if (!groupsMap.has(group)) {
        groupsMap.set(group, []);
      }
      groupsMap.get(group)!.push(setting);
    }

    this.groupedSettings = Array.from(groupsMap.entries()).map(([groupName, items]) => ({
      groupName,
      items
    }));
  }

  public getOptions(optionsString: string): string[] {
    if (!optionsString) return [];
    try {
      const parsed = JSON.parse(optionsString);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) { }
    return optionsString.split(',').map(s => s.trim());
  }

  public getBooleanValue(val: string): boolean {
    return val === 'true';
  }

  public setBooleanValue(setting: UserRolCompanySettingInterface, val: boolean): void {
    setting.usrrolcmpset_value = val ? 'true' : 'false';
  }

  private getSettingsSchema(roleName: string): UserRolCompanySettingInterface[] {
    const normalizedRole = roleName ? roleName.toLowerCase().trim() : '';

    // 1. Esquema para sysadmin
    if (normalizedRole === 'sysadmin') {
      return [
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '1',
          usrrolcmpset_key: 'ALLOW_GLOBAL_BACKUP',
          usrrolcmpset_parameter: 'Permitir backups globales',
          usrrolcmpset_description: 'Habilita al sysadmin a generar copias de seguridad de toda la base de datos.',
          dtp_uuid: 'boolean',
          usrrolcmpset_value: 'true',
          usrrolcmpset_group: 'Sistema',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        },
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '2',
          usrrolcmpset_key: 'SYSTEM_MAINTENANCE_MODE',
          usrrolcmpset_parameter: 'Modo mantenimiento',
          usrrolcmpset_description: 'Pone la aplicación en modo mantenimiento para todos los demás roles.',
          dtp_uuid: 'boolean',
          usrrolcmpset_value: 'false',
          usrrolcmpset_group: 'Sistema',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        }
      ];
    }

    // 2. Esquema para admin
    if (normalizedRole === 'admin') {
      return [
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '1',
          usrrolcmpset_key: 'ALLOW_USER_CREATION',
          usrrolcmpset_parameter: 'Permitir creación de usuarios',
          usrrolcmpset_description: 'Habilita al administrador a dar de alta nuevos usuarios en la empresa.',
          dtp_uuid: 'boolean',
          usrrolcmpset_value: 'true',
          usrrolcmpset_group: 'Administración',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        },
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '2',
          usrrolcmpset_key: 'MAX_DISCOUNT_PERCENTAGE',
          usrrolcmpset_parameter: 'Descuento máximo permitido',
          usrrolcmpset_description: 'Porcentaje máximo de descuento que el administrador puede autorizar en operaciones.',
          dtp_uuid: 'number',
          usrrolcmpset_value: '20',
          usrrolcmpset_group: 'Límites',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        }
      ];
    }

    // 3. Esquema para viewer
    if (normalizedRole === 'viewer') {
      return [
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '1',
          usrrolcmpset_key: 'SHOW_PRICES',
          usrrolcmpset_parameter: 'Mostrar precios y costos',
          usrrolcmpset_description: 'Determina si el usuario puede ver los valores monetarios en reportes y tablas.',
          dtp_uuid: 'boolean',
          usrrolcmpset_value: 'true',
          usrrolcmpset_group: 'Visualización',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        },
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '2',
          usrrolcmpset_key: 'EXPORT_DATA_LIMIT',
          usrrolcmpset_parameter: 'Límite de filas a exportar',
          usrrolcmpset_description: 'Cantidad máxima de registros que el visualizador puede exportar a Excel/PDF por vez.',
          dtp_uuid: 'number',
          usrrolcmpset_value: '100',
          usrrolcmpset_group: 'Límites',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        }
      ];
    }

    // 4. Esquema para editor
    if (normalizedRole === 'editor') {
      return [
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '1',
          usrrolcmpset_key: 'ALLOW_WORKS_EDITION',
          usrrolcmpset_parameter: 'Permitir edición de trabajos',
          usrrolcmpset_description: 'Habilita al editor a modificar campos de trabajos asignados.',
          dtp_uuid: 'boolean',
          usrrolcmpset_value: 'true',
          usrrolcmpset_group: 'Edición',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        },
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '2',
          usrrolcmpset_key: 'MAX_WORKS_PER_DAY',
          usrrolcmpset_parameter: 'Máximo de trabajos por día',
          usrrolcmpset_description: 'Cantidad límite de trabajos que el editor puede tener asignados diariamente.',
          dtp_uuid: 'number',
          usrrolcmpset_value: '10',
          usrrolcmpset_group: 'Límites',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        }
      ];
    }

    // 5. Esquema para cliente
    if (normalizedRole === 'cliente') {
      return [
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '1',
          usrrolcmpset_key: 'ALLOW_AUTO_SCHEDULING',
          usrrolcmpset_parameter: 'Permitir auto-agendamiento',
          usrrolcmpset_description: 'Habilita al cliente a programar sus propios trabajos en fechas disponibles.',
          dtp_uuid: 'boolean',
          usrrolcmpset_value: 'true',
          usrrolcmpset_group: 'Cliente',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        },
        {
          cmp_uuid: this.cmp_uuid,
          usr_uuid: this.usr_uuid,
          rol_uuid: this.rol_uuid,
          usrrolcmpset_uuid: '2',
          usrrolcmpset_key: 'VIEW_INVOICES',
          usrrolcmpset_parameter: 'Ver comprobantes/facturas',
          usrrolcmpset_description: 'Habilita al cliente a visualizar y descargar sus comprobantes históricos.',
          dtp_uuid: 'boolean',
          usrrolcmpset_value: 'true',
          usrrolcmpset_group: 'Finanzas',
          usrrolcmpset_options: '',
          usrrolcmpset_updatedat: new Date(),
          usrrolcmpset_createdat: new Date()
        }
      ];
    }

    // Fallback: Esquema base mínimo
    return [
      {
        cmp_uuid: this.cmp_uuid,
        usr_uuid: this.usr_uuid,
        rol_uuid: this.rol_uuid,
        usrrolcmpset_uuid: '1',
        usrrolcmpset_key: 'GENERAL_NOTIFICATIONS',
        usrrolcmpset_parameter: 'Notificaciones generales',
        usrrolcmpset_description: 'Activa o desactiva las alertas generales del sistema para este usuario.',
        dtp_uuid: 'boolean',
        usrrolcmpset_value: 'true',
        usrrolcmpset_group: 'Notificaciones',
        usrrolcmpset_options: '',
        usrrolcmpset_updatedat: new Date(),
        usrrolcmpset_createdat: new Date()
      }
    ];
  }

  public onSave(): void {
    console.log('Guardando configuración de rol/usuario:', this.settings);
    this.isLoading = true;

    // UUIDs de tipos de datos en la base de datos (con \r\n para coincidir con la PK de la tabla dtp_datatypes)
    const DTP_UUIDS_DB = {
      BOOLEAN: 'c41b4853-bb62-4889-8866-d77c99689f1f',
      STRING: '680fd25d-d138-408a-8929-693893c0e722',
      INTEGER: 'a7e15110-814e-4a3c-a97e-a2a24248757b\r\n',
      FLOAT: '23e5b636-03a9-4601-99ef-393b0ce838b6\r\n',
      ARRAY: '2d17ccdf-4890-4c02-8f50-d6ce20f072bf'
    };

    const saveRequests = this.settings.map(setting => {
      const payload = { ...setting };
      payload.cmp_uuid = this.cmp_uuid;
      payload.usr_uuid = this.usr_uuid;
      payload.rol_uuid = this.rol_uuid;

      const uiType = payload.dtp_uuid;
      if (uiType === 'boolean') {
        payload.dtp_uuid = DTP_UUIDS_DB.BOOLEAN;
      } else if (uiType === 'select') {
        payload.dtp_uuid = DTP_UUIDS_DB.ARRAY;
      } else if (uiType === 'number') {
        payload.dtp_uuid = String(payload.usrrolcmpset_value).includes('.') ? DTP_UUIDS_DB.FLOAT : DTP_UUIDS_DB.INTEGER;
      } else if (uiType === 'color' || uiType === 'string') {
        payload.dtp_uuid = DTP_UUIDS_DB.STRING;
      }

      const isNew = !payload.usrrolcmpset_uuid || payload.usrrolcmpset_uuid.length < 5;

      if (isNew) {
        payload.usrrolcmpset_uuid = this.generateUuid();
        return this._settingsService.saveUserRolesCompanySetting(payload);
      } else {
        return this._settingsService.updateUserRolesCompanySetting(payload);
      }
    });

    if (saveRequests.length === 0) {
      this.isLoading = false;
      this._messageService.warning('Sin cambios', 'No hay configuraciones para guardar.');
      return;
    }

    forkJoin(saveRequests).subscribe({
      next: () => {
        this.isLoading = false;
        this._messageService.success('Configuración Guardada', 'Las configuraciones se procesaron correctamente.', () => {
          this._location.back();
        });
      },
      error: (err) => {
        console.error('Error al procesar configuraciones de rol/usuario', err);
        this.isLoading = false;
        this._messageService.error('Error al guardar', 'Hubo un problema al procesar los ajustes. Por favor, reintente.');
      }
    });
  }

  private generateUuid(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  public onCancel(): void {
    this._location.back();
  }
}
