import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { WorkResults } from '../interfaces/work';
import { ConnectionService } from './connection.service';
import { PouchdbService } from './pouchdb.service';

/**
 * @description Servicio principal de gestión de Órdenes de Trabajo (OT).
 * Centraliza las operaciones CRUD contra el backend de la API y proporciona soporte híbrido
 * online/offline sincronizando las órdenes locales mediante `PouchdbService` y evaluando la conectividad
 * en tiempo real a través de `ConnectionService`.
 */
@Injectable({
  providedIn: 'root'
})
export class WorksService {

  constructor(
    private _http: HttpClient,
    private _connectionService: ConnectionService,
    private _pouchdbService: PouchdbService
  ) { }

  /**
   * @description Obtiene el listado general paginado y filtrado de órdenes de trabajo para una empresa dada.
   * 
   * @param cmp_uuid Identificador UUID de la empresa.
   * @param wrk_dateFrom Fecha de inicio para el rango de búsqueda (opcional).
   * @param wrk_dateTo Fecha final para el rango de búsqueda (opcional).
   * @param wrk_fullname Filtro de texto por nombre o razón social del cliente (opcional).
   * @param wrks_uuid Identificador UUID del estado de trabajo a filtrar (opcional).
   * @param page Número de página solicitada (opcional).
   * @param perPage Cantidad de registros por página (opcional).
   * @param field_order Campo de la entidad por el cual ordenar los resultados (opcional).
   * @param wrk_orderby Dirección del ordenamiento: 'ASC' o 'DESC' (opcional).
   * @returns {Observable<WorkResults>} Flujo observable con la respuesta paginada y colección de trabajos.
   */
  public getWorks(cmp_uuid: string, wrk_dateFrom?: string, wrk_dateTo?: string, wrk_fullname?: string, wrks_uuid?: string, page?: number, perPage?: number, field_order?: string, wrk_orderby?: string): Observable<WorkResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');

    let params = new HttpParams();

    if (wrk_dateFrom) {
      params = params.set('wrk_dateFrom', wrk_dateFrom);
    }

    if (wrk_dateTo) {
      params = params.set('wrk_dateTo', wrk_dateTo);
    }

    if (wrk_fullname) {
      params = params.set('wrk_fullname', wrk_fullname);
    }

    if (wrks_uuid) {
      params = params.set('wrks_uuid', wrks_uuid);
    }

    if (page) {
      params = params.set('page', page.toString());
    }

    if (perPage) {
      params = params.set('perPage', perPage.toString());
    }

    if (field_order) {
      params = params.set('field_order', field_order);
    }

    if (wrk_orderby) {
      params = params.set('wrk_orderby', wrk_orderby);
    }

    return this._http.get<WorkResults>(`${environment.apiUrl}works/${cmp_uuid}`, { headers, params });
  }

  public getWorkById(cmp_uuid: string, wrk_uuid: string): Observable<any> {
    let headers = new HttpHeaders().set('content-type', 'application/json');

    return this._http.get(environment.apiUrl + 'work/' + cmp_uuid + '/' + wrk_uuid, { headers: headers });
  }

  public saveWork(work: any): Observable<any> {
    let params = JSON.stringify(work);
    let headers = new HttpHeaders().set('content-type', 'application/json');

    return this._http.post(environment.apiUrl + 'work', params, { headers: headers });
  }

  public updateWork(work: any): Observable<any> {
    let params = JSON.stringify(work);
    let headers = new HttpHeaders().set('content-type', 'application/json');

    return this._http.put(environment.apiUrl + 'work/' + work.cmp_uuid + '/' + work.wrk_uuid, params, { headers: headers });
  }

  public deleteWork(cmp_uuid: string, wrk_uuid: string): Observable<any> {
    let headers = new HttpHeaders().set('content-type', 'application/json');

    return this._http.delete(environment.apiUrl + 'work/' + cmp_uuid + '/' + wrk_uuid, { headers: headers });
  }

  public getPendingWorks(cmp_uuid: string, wrks_uuid?: string, wrk_route?: string, page?: number, perPage?: number, field_order?: string, wrk_orderby?: string): Observable<WorkResults> {
    if (!this._connectionService.isOnline()) {
      return from(
        this._pouchdbService.getPendingWorksLocal(
          wrks_uuid || '',
          wrk_route || '',
          page || 1,
          perPage || 10,
          field_order || 'wrk_workdate',
          wrk_orderby || 'ASC'
        )
      );
    }

    const headers = new HttpHeaders().set('content-type', 'application/json');

    let params = new HttpParams();

    if (wrks_uuid) {
      params = params.set('wrks_uuid', wrks_uuid);
    }

    if (wrk_route) {
      params = params.set('wrk_route', wrk_route);
    }

    if (page) {
      params = params.set('page', page.toString());
    }

    if (perPage) {
      params = params.set('perPage', perPage.toString());
    }

    if (field_order) {
      params = params.set('field_order', field_order);
    }

    if (wrk_orderby) {
      params = params.set('wrk_orderby', wrk_orderby);
    }

    return this._http.get<WorkResults>(`${environment.apiUrl}pending-works/${cmp_uuid}`, { headers, params }).pipe(
      tap((response: WorkResults) => {
        if (response && response.data) {
          this._pouchdbService.saveWorksBatch(response.data);
        }
      })
    );
  }

  public getPendingWorksByUser(cmp_uuid: string, usr_uuid: string, wrks_uuid?: string, wrk_route?: string, page?: number, perPage?: number, field_order?: string, wrk_orderby?: string): Observable<WorkResults> {
    if (!this._connectionService.isOnline()) {
      return from(
        this._pouchdbService.getPendingWorksLocal(
          wrks_uuid || '',
          wrk_route || '',
          page || 1,
          perPage || 10,
          field_order || 'wrk_workdate',
          wrk_orderby || 'ASC'
        )
      );
    }

    const headers = new HttpHeaders().set('content-type', 'application/json');

    let params = new HttpParams();

    if (wrks_uuid) {
      params = params.set('wrks_uuid', wrks_uuid);
    }

    if (wrk_route) {
      params = params.set('wrk_route', wrk_route);
    }

    if (page) {
      params = params.set('page', page.toString());
    }

    if (perPage) {
      params = params.set('perPage', perPage.toString());
    }

    if (field_order) {
      params = params.set('field_order', field_order);
    }

    if (wrk_orderby) {
      params = params.set('wrk_orderby', wrk_orderby);
    }

    return this._http.get<WorkResults>(`${environment.apiUrl}pending-works-by-user/${cmp_uuid}/${usr_uuid}`, { headers, params }).pipe(
      tap((response: WorkResults) => {
        if (response && response.data) {
          this._pouchdbService.saveWorksBatch(response.data);
        }
      })
    );
  }

  public getWorkScheduler(cmp_uuid: string, wrk_dateFrom?: string, wrk_dateTo?: string, wrks_uuid?: string, wrk_route?: string, field_order?: string, wrk_orderby?: string): Observable<WorkResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');

    let params = new HttpParams();

    if (wrk_dateFrom) {
      params = params.set('wrk_dateFrom', wrk_dateFrom);
    }

    if (wrk_dateTo) {
      params = params.set('wrk_dateTo', wrk_dateTo);
    }

    if (wrks_uuid) {
      params = params.set('wrks_uuid', wrks_uuid);
    }

    if (wrk_route) {
      params = params.set('wrk_route', wrk_route);
    }

    if (field_order) {
      params = params.set('field_order', field_order);
    }

    if (wrk_orderby) {
      params = params.set('wrk_orderby', wrk_orderby);
    }

    return this._http.get<WorkResults>(`${environment.apiUrl}works-scheduler/${cmp_uuid}`, { headers, params });
  }

  public getWorksByAddress(cmp_uuid: string, cus_uuid?: string, adr_uuid?: string, page?: number, perPage?: number, field_order?: string, wrk_orderby?: string): Observable<WorkResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');

    let params = new HttpParams();

    if (cus_uuid) {
      params = params.set('cus_uuid', cus_uuid);
    }

    if (adr_uuid) {
      params = params.set('adr_uuid', adr_uuid);
    }

    if (page) {
      params = params.set('page', page.toString());
    }

    if (perPage) {
      params = params.set('perPage', perPage.toString());
    }

    if (field_order) {
      params = params.set('field_order', field_order);
    }

    if (wrk_orderby) {
      params = params.set('wrk_orderby', wrk_orderby);
    }

    return this._http.get<WorkResults>(`${environment.apiUrl}works-by-address/${cmp_uuid}`, { headers, params });
  }

  public updateWorksOrder(cmp_uuid: string, orders: { wrk_uuid: string, wrk_order: number }[]): Observable<any> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    const body = JSON.stringify({ orders });
    return this._http.put(`${environment.apiUrl}works/bulk-order/${cmp_uuid}`, body, { headers });
  }
}
