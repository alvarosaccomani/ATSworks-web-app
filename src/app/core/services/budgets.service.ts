import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Budget, BudgetResults } from '../interfaces/budget';

export interface BudgetListFilters {
  status?: string;
  type?: string;
  search?: string;
  calculator_key?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BudgetsService {
  constructor(private _http: HttpClient) {}

  public getBudgets(
    cmp_uuid: string,
    filters?: BudgetListFilters,
    page?: number,
    perPage?: number
  ): Observable<BudgetResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    let params = new HttpParams();

    if (filters?.status) {
      params = params.set('status', filters.status);
    }
    if (filters?.type) {
      params = params.set('type', filters.type);
    }
    if (filters?.search) {
      params = params.set('search', filters.search);
    }
    if (filters?.calculator_key) {
      params = params.set('calculator_key', filters.calculator_key);
    }
    if (page) {
      params = params.set('page', page.toString());
    }
    if (perPage) {
      params = params.set('perPage', perPage.toString());
    }

    return this._http.get<BudgetResults>(
      `${environment.apiUrl}budgets/${cmp_uuid}`,
      { headers, params }
    );
  }

  public getBudgetById(
    cmp_uuid: string,
    bud_uuid: string
  ): Observable<{ success: boolean; data: Budget }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.get<{ success: boolean; data: Budget }>(
      `${environment.apiUrl}budget/${cmp_uuid}/${bud_uuid}`,
      { headers }
    );
  }

  public createBudget(
    budget: Partial<Budget>
  ): Observable<{ success: boolean; data: Budget; message?: string }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.post<{ success: boolean; data: Budget; message?: string }>(
      `${environment.apiUrl}budget`,
      JSON.stringify(budget),
      { headers }
    );
  }

  public updateBudget(
    cmp_uuid: string,
    bud_uuid: string,
    budget: Partial<Budget>
  ): Observable<{ success: boolean; data: Budget; message?: string }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.put<{ success: boolean; data: Budget; message?: string }>(
      `${environment.apiUrl}budget/${cmp_uuid}/${bud_uuid}`,
      JSON.stringify(budget),
      { headers }
    );
  }

  public deleteBudget(
    cmp_uuid: string,
    bud_uuid: string
  ): Observable<{ success: boolean; message?: string }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.delete<{ success: boolean; message?: string }>(
      `${environment.apiUrl}budget/${cmp_uuid}/${bud_uuid}`,
      { headers }
    );
  }

  public convertToWork(
    cmp_uuid: string,
    bud_uuid: string,
    payload?: Record<string, any>
  ): Observable<{ success: boolean; data: any; message?: string }> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.post<{ success: boolean; data: any; message?: string }>(
      `${environment.apiUrl}budget/${cmp_uuid}/${bud_uuid}/convert-to-work`,
      JSON.stringify(payload || {}),
      { headers }
    );
  }
}
