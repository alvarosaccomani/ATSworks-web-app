import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CompanyMenusService {

  constructor(
    private _http: HttpClient
  ) { }

  public getCompanyMenus(cmp_uuid: string): Observable<any> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.get(`${environment.apiUrl}company-menu/${cmp_uuid}`, { headers });
  }

  public saveCompanyMenu(companyMenu: any): Observable<any> {
    const params = JSON.stringify(companyMenu);
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.post(`${environment.apiUrl}company-menu`, params, { headers });
  }

  public deleteCompanyMenu(cmpmnu_uuid: string): Observable<any> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.delete(`${environment.apiUrl}company-menu/${cmpmnu_uuid}`, { headers });
  }

  public syncCompanyMenus(cmp_uuid: string, mnu_uuids: string[]): Observable<any> {
    const params = JSON.stringify({ mnu_uuids });
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.put(`${environment.apiUrl}company-menu/sync/${cmp_uuid}`, params, { headers });
  }
}
