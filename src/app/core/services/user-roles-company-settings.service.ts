import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserRolCompanySettingResults } from '../interfaces/user-rol-company-setting';

@Injectable({
  providedIn: 'root',
})
export class UserRolesCompanySettingsService {

  constructor(
    private _http: HttpClient
  ) { }

  /**
   * Obtiene todas las configuraciones de roles por usuario.
   */
  public getUserRolesCompanySettings(cmp_uuid: string, usr_uuid: string, rol_uuid: string): Observable<UserRolCompanySettingResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    let params = new HttpParams();

    return this._http.get<UserRolCompanySettingResults>(
      `${environment.apiUrl}user-roles-companies-settings/${cmp_uuid}/${usr_uuid}/${rol_uuid}`, 
      { headers, params }
    );
  }

  /**
   * Guarda una configuración de rol por usuario.
   */
  public saveUserRolesCompanySetting(setting: any): Observable<any> {
    let params = JSON.stringify(setting);
    let headers = new HttpHeaders().set('content-type', 'application/json');

    return this._http.post(environment.apiUrl + 'user-roles-company-setting', params, { headers: headers });
  }

  /**
   * Actualiza una configuración de rol por usuario.
   */
  public updateUserRolesCompanySetting(setting: any): Observable<any> {
    let params = JSON.stringify(setting);
    let headers = new HttpHeaders().set('content-type', 'application/json');

    return this._http.put(
      `${environment.apiUrl}user-roles-company-setting/${setting.cmp_uuid}/${setting.usr_uuid}/${setting.rol_uuid}/${setting.usrrolcmpset_uuid}`, 
      params, 
      { headers: headers }
    );
  }  
}
