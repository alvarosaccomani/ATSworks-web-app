import { Injectable, signal, inject } from '@angular/core';
import { CompaniesSettingsService } from './companies-settings.service';
import { SessionService } from './session.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsStateService {
  // Estado interno (Signal reactiva)
  private _settings = signal<Record<string, string>>({});

  // Exposición pública de lectura
  public settings = this._settings.asReadonly();

  private _settingsService = inject(CompaniesSettingsService);
  private _sessionService = inject(SessionService);

  constructor() {
    // Escucha cambios de sesión de forma automática para cargar y cachear configuraciones
    this._sessionService.session$.subscribe(session => {
      const cmp_uuid = session?.company?.cmp_uuid || '';
      if (cmp_uuid) {
        this.loadCompanySettings(cmp_uuid);
      } else {
        this._settings.set({});
      }
    });
  }

  /**
   * Carga en caché las configuraciones de la empresa activa.
   * @param cmp_uuid UUID de la empresa.
   */
  public loadCompanySettings(cmp_uuid: string): void {
    if (!cmp_uuid) return;

    this._settingsService.getCompaniesSettings(cmp_uuid).subscribe({
      next: (res) => {
        const dictionary: Record<string, string> = {};
        if (res.data) {
          res.data.forEach(item => {
            if (item.cmps_key) {
              dictionary[item.cmps_key.trim()] = item.cmps_value;
            }
          });
        }
        this._settings.set(dictionary);
      },
      error: (err) => {
        console.error('Error cacheando configuraciones:', err);
        this._settings.set({}); // Reseteo defensivo para evitar inconsistencias
      }
    });
  }

  /**
   * Helper para obtener un parámetro de configuración tipo string.
   * Si la clave no existe, retorna el valor por defecto.
   */
  public getSetting(key: string, defaultValue: string = ''): string {
    return this._settings()[key] ?? defaultValue;
  }

  /**
   * Helper para obtener un parámetro de configuración booleano.
   * Si la clave no existe, retorna el valor por defecto.
   */
  public getBooleanSetting(key: string, defaultValue: boolean = false): boolean {
    const val = this._settings()[key];
    if (val === undefined || val === null) {
      return defaultValue;
    }
    return val === 'true' || val === '1';
  }

  /**
   * Helper para obtener un parámetro de configuración numérico.
   * Si la clave no existe o no es un número válido, retorna el valor por defecto.
   */
  public getNumberSetting(key: string, defaultValue: number = 0): number {
    const val = this._settings()[key];
    if (val === undefined || val === null) {
      return defaultValue;
    }
    const num = Number(val);
    return isNaN(num) ? defaultValue : num;
  }
}
