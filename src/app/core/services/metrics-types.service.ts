import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MetricTypeResults } from '../interfaces/metric-type/metric-type-results.interface';

@Injectable({
  providedIn: 'root',
})
export class MetricsTypesService {

  constructor(
    private _http: HttpClient
  ) { }

  public getMetricTypes(filter: string, page?: number, perPage?: number): Observable<MetricTypeResults> {
    let headers = new HttpHeaders().set('content-type','application/json');

    if(page && perPage) {
      filter = `${filter}/${page}/${perPage}`;
    }

    return this._http.get<MetricTypeResults>(environment.apiUrl + 'metric-types/' + filter, {headers:headers})
  }

  public getMetricTypeById(mety_uuid: string): Observable<any> {
    let headers = new HttpHeaders().set('content-type','application/json');
    return this._http.get(environment.apiUrl + 'metric-type/' + mety_uuid, {headers:headers});
  }

  public createMetricType(body: any): Observable<any> {
    let headers = new HttpHeaders().set('content-type','application/json');
    return this._http.post(environment.apiUrl + 'metric-type', body, {headers:headers});
  }

  public updateMetricType(mety_uuid: string, body: any): Observable<any> {
    let headers = new HttpHeaders().set('content-type','application/json');
    return this._http.put(environment.apiUrl + 'metric-type/' + mety_uuid, body, {headers:headers});
  }

  public deleteMetricType(mety_uuid: string): Observable<any> {
    let headers = new HttpHeaders().set('content-type','application/json');
    return this._http.delete(environment.apiUrl + 'metric-type/' + mety_uuid, {headers:headers});
  }
}
