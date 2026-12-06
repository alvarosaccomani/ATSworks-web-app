import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TypeWorkResults } from '../interfaces/type-work/type-work.interface';

@Injectable({
  providedIn: 'root'
})
export class TypeWorksService {

  constructor(
    private _http: HttpClient
  ) { }

  public getTypeWorks(cmp_uuid: string): Observable<TypeWorkResults> {
    const headers = new HttpHeaders().set('content-type', 'application/json');
    return this._http.get<TypeWorkResults>(`${environment.apiUrl}type-works/${cmp_uuid}`, { headers });
  }
}
