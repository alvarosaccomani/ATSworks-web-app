import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BudgetCatalogItem, BudgetCatalogResults } from '../interfaces/budget';

@Injectable({
  providedIn: 'root'
})
export class BudgetCatalogService {
  constructor(private _http: HttpClient) {}

  public getCatalogItems(
    cmp_uuid: string,
    calculator_key?: string,
    filter?: string,
    page?: number,
    perPage?: number
  ): Observable<BudgetCatalogResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    let params = new HttpParams();

    if (calculator_key) {
      params = params.set('calculator_key', calculator_key);
    }
    if (filter) {
      params = params.set('filter', filter);
    }
    if (page) {
      params = params.set('page', page.toString());
    }
    if (perPage) {
      params = params.set('perPage', perPage.toString());
    }

    return this._http.get<BudgetCatalogResults>(
      `${environment.apiUrl}budget-catalog/${cmp_uuid}`,
      { headers, params }
    );
  }

  public getCatalogItemById(
    cmp_uuid: string,
    bcat_uuid: string
  ): Observable<{ success: boolean; data: BudgetCatalogItem }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.get<{ success: boolean; data: BudgetCatalogItem }>(
      `${environment.apiUrl}budget-catalog-item/${cmp_uuid}/${bcat_uuid}`,
      { headers }
    );
  }

  public createCatalogItem(
    item: Partial<BudgetCatalogItem>
  ): Observable<{ success: boolean; data: BudgetCatalogItem; message?: string }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.post<{ success: boolean; data: BudgetCatalogItem; message?: string }>(
      `${environment.apiUrl}budget-catalog`,
      JSON.stringify(item),
      { headers }
    );
  }

  public updateCatalogItem(
    cmp_uuid: string,
    bcat_uuid: string,
    item: Partial<BudgetCatalogItem>
  ): Observable<{ success: boolean; data: BudgetCatalogItem; message?: string }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.put<{ success: boolean; data: BudgetCatalogItem; message?: string }>(
      `${environment.apiUrl}budget-catalog/${cmp_uuid}/${bcat_uuid}`,
      JSON.stringify(item),
      { headers }
    );
  }

  public deleteCatalogItem(
    cmp_uuid: string,
    bcat_uuid: string
  ): Observable<{ success: boolean; message?: string }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.delete<{ success: boolean; message?: string }>(
      `${environment.apiUrl}budget-catalog/${cmp_uuid}/${bcat_uuid}`,
      { headers }
    );
  }
}
