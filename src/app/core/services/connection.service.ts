import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * @description Servicio reactivo de monitoreo de conectividad de red del navegador/dispositivo.
 * Expone un observable `connectionStatus$` y métodos utilitarios para determinar si la aplicación
 * se encuentra operando en modo en línea (`online`) o fuera de línea (`offline`).
 */
@Injectable({
  providedIn: 'root'
})
export class ConnectionService {

  private connectionStatus = new BehaviorSubject<boolean>(navigator.onLine);
  public connectionStatus$ = this.connectionStatus.asObservable();

  constructor() {
    window.addEventListener('online', this.updateConnectionStatus);
    window.addEventListener('offline', this.updateConnectionStatus);
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.updateConnectionStatus);
    window.removeEventListener('offline', this.updateConnectionStatus);
  }

  private updateConnectionStatus = () => {
    this.connectionStatus.next(navigator.onLine);
  };

  public isOnline(): boolean {
    return navigator.onLine;
  }
}
