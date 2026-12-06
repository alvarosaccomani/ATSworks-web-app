import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, of } from 'rxjs';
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

import { CompaniesSettingsService } from '../../../core/services/companies-settings.service';
import { DataTypesService } from '../../../core/services/data-types.service';
import { MessageService } from '../../../core/services/message.service';
import { CompanySettingInterface } from '../../../core/interfaces/company-setting';
import { DataTypeInterface } from '../../../core/interfaces/data-type';
import { resolveDataTypeUuidForUiSetting, resolveUiSettingType } from '../../../core/utils/catalog-resolver';

/**
 * @description Componente de administración de configuraciones y parámetros globales de empresa.
 * Permite a los superadministradores personalizar la identidad visual, parámetros operativos,
 * límites de planes y preferencias funcionales del tenant activo.
 */
@Component({
  selector: 'app-company-settings',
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
  templateUrl: './company-settings.component.html',
  styleUrl: './company-settings.component.scss'
})
export class CompanySettingsComponent implements OnInit {

  private readonly destroyRef = inject(DestroyRef);

  public settings: CompanySettingInterface[] = [];
  public groupedSettings: { groupName: string, items: CompanySettingInterface[] }[] = [];
  public isLoading: boolean = true;
  private dataTypes: DataTypeInterface[] = [];
  private cmp_uuid: string = '';

  constructor(
    private _route: ActivatedRoute,
    private _settingsService: CompaniesSettingsService,
    private _dataTypesService: DataTypesService,
    private _messageService: MessageService,
    private _location: Location
  ) { }

  ngOnInit(): void {
    this._route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.cmp_uuid = params['cmp_uuid'];
      if (this.cmp_uuid) {
        this.loadSettings();
      }
    });
  }

  private loadSettings(): void {
    this.isLoading = true;
    forkJoin({
      dataTypesResponse: this._dataTypesService.getDataTypes(null!, null!, null!).pipe(
        catchError((err) => {
          console.error('Error al cargar tipos de datos', err);
          return of({ data: [] as DataTypeInterface[] });
        })
      ),
      settingsResponse: this._settingsService.getCompaniesSettings(this.cmp_uuid).pipe(
        catchError((err) => {
          console.error('Error al cargar settings', err);
          return of({ data: [] as CompanySettingInterface[] });
        })
      )
    }).subscribe({
      next: ({ dataTypesResponse, settingsResponse }) => {
        this.dataTypes = dataTypesResponse?.data || [];
        const dbSettings: CompanySettingInterface[] = settingsResponse?.data || [];
        this.mergeSettings(dbSettings);
        this.isLoading = false;
      }
    });
  }

  private mergeSettings(dbSettings: CompanySettingInterface[]): void {
    const schema = this.getSettingsSchema();
    this.settings = schema.map(schemaItem => {
      // Buscar si el ajuste ya existe guardado en la Base de Datos para esta empresa
      const existing = dbSettings.find(db => db.cmps_key === schemaItem.cmps_key);

      if (existing) {
        const frontendDataType = resolveUiSettingType(existing.dtp_uuid, existing.cmps_key, this.dataTypes);

        // Si existe, combinamos su valor real en DB pero actualizamos textos descriptivos por si cambiaron en el frontend
        return {
          ...existing,
          dtp_uuid: frontendDataType,
          cmps_parameter: schemaItem.cmps_parameter,
          cmps_description: schemaItem.cmps_description,
          cmps_group: schemaItem.cmps_group,
          cmps_options: schemaItem.cmps_options
        };
      }

      // Si no existe (es una config nueva agregada por primera vez al hardcode), devolvemos el valor por defecto del esquema
      return { ...schemaItem };
    });

    this.groupSettingsByCategory();
  }

  private groupSettingsByCategory(): void {
    const groupsMap = new Map<string, CompanySettingInterface[]>();

    for (const setting of this.settings) {
      const group = setting.cmps_group || 'General';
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

  public setBooleanValue(setting: CompanySettingInterface, val: boolean): void {
    setting.cmps_value = val ? 'true' : 'false';
  }

  private getSettingsSchema(): CompanySettingInterface[] {
    return [
      {
        cmp_uuid: this.cmp_uuid,
        cmps_uuid: '1',
        cmps_key: 'ALLOW_TPS_ORDER',
        cmps_parameter: 'Permite ordenar automaticamente',
        cmps_description: 'Permitir que los trabajos se ordenen mediante el algoritmo de Problema del Viajante de Comercio.',
        dtp_uuid: 'boolean',
        cmps_value: 'true',
        cmps_group: 'Trabajos',
        cmps_options: '',
        cmps_updatedat: new Date(),
        cmps_createdat: new Date()
      }
    ];
  }

  public onSave(): void {
    this.isLoading = true;

    // Preparamos las peticiones para guardar cada configuración
    const saveRequests = this.settings.map(setting => {
      const payload = { ...setting };
      payload.cmp_uuid = this.cmp_uuid;

      // Traducir el tipo amigable de la UI al UUID real de la base de datos
      payload.dtp_uuid = resolveDataTypeUuidForUiSetting(
        payload.dtp_uuid,
        payload.cmps_value,
        this.dataTypes
      );

      // Si el cmps_uuid es solo un número (placeholder del esquema inicial),
      // generamos un UUID real para que la inserción sea exitosa.
      const isNew = !payload.cmps_uuid || payload.cmps_uuid.length < 5;

      if (isNew) {
        payload.cmps_uuid = this.generateUuid();
        return this._settingsService.saveCompanySetting(payload);
      } else {
        return this._settingsService.updateCompanySetting(payload);
      }
    });

    if (saveRequests.length === 0) {
      this.isLoading = false;
      this._messageService.warning('Sin cambios', 'No hay configuraciones para guardar.');
      return;
    }

    // Ejecutamos todas las peticiones en paralelo
    forkJoin(saveRequests).subscribe({
      next: (results) => {
        this.isLoading = false;
        this._messageService.success('Configuración Guardada', 'Las configuraciones se procesaron correctamente.', () => {
          this._location.back();
        });
      },
      error: (err) => {
        console.error('Error al procesar configuraciones', err);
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
