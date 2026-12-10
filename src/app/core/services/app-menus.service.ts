import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MenuResults } from '../interfaces/menu';

@Injectable({
  providedIn: 'root',
})
export class AppMenusService {
  
  constructor(
    private _http: HttpClient
  ) { }

  /**
   * Obtiene todos los menús con paginación y filtros.
   */
  public getMenus(
    mnu_title?: string, 
    page: number = 1, 
    perPage: number = 10,
    field_sort: string = 'mnu_order',
    sort: string = 'ASC',
    mnu_showondashboard?: boolean
  ): Observable<MenuResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    let params = new HttpParams()
      .set('page', page.toString())
      .set('perPage', perPage.toString())
      .set('field_order', field_sort)
      .set('mnu_orderby', sort);

    if (mnu_title) {
      params = params.set('mnu_title', mnu_title);
    }
    if (mnu_showondashboard !== undefined) {
      params = params.set('mnu_showondashboard', mnu_showondashboard.toString());
    }

    return this._http.get<MenuResults>(`${environment.apiUrl}menus`, { headers, params });
  }

  /**
   * Obtiene un menú por su UUID.
   */
  public getMenuById(mnu_uuid: string): Observable<any> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.get(`${environment.apiUrl}menu/${mnu_uuid}`, { headers });
  }

  /**
   * Crea un nuevo menú.
   */
  public saveMenu(menu: any): Observable<any> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    const params = JSON.stringify(menu);
    return this._http.post(`${environment.apiUrl}menu`, params, { headers });
  }

  /**
   * Actualiza un menú existente.
   */
  public updateMenu(menu: any): Observable<any> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    const params = JSON.stringify(menu);
    return this._http.put(`${environment.apiUrl}menu/${menu.mnu_uuid}`, params, { headers });
  }

  /**
   * Elimina un menú por su UUID.
   */
  public deleteMenu(mnu_uuid: string): Observable<any> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.delete(`${environment.apiUrl}menu/${mnu_uuid}`, { headers });
  }

  /**
   * Obtiene los ítems del menú en formato de árbol.
   */
  public getMenuItemsTree(cmp_uuid?: string): Observable<{ data: any[] }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    let params = new HttpParams();
    if (cmp_uuid) {
      params = params.set('cmp_uuid', cmp_uuid);
    }
    return this._http.get<{ data: any[] }>(`${environment.apiUrl}menu-tree`, { headers, params });
  }

  /**
   * Obtiene los ítems del menú configurados para el dashboard.
   */
  public getDashboardMenuItems(): Observable<{ data: any[] }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.get<{ data: any[] }>(`${environment.apiUrl}menu-dashboard`, { headers });
  }
}
