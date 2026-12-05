import { Injectable, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SessionData, SessionService } from './session.service';
import { SharedDataService } from './shared-data.service';

interface JoinCompanyAck {
  ok: boolean;
  error?: string;
}

/**
 * @description Real-time bidirectional communication service powered by Socket.IO.
 * Manages authenticated WebSocket connections scoped to the active JWT session and tenant (`cmp_uuid`),
 * automatically joining company rooms on connect/company switch and disconnecting on logout.
 */
@Injectable({
  providedIn: 'root'
})
export class SocketService implements OnDestroy {
  private socket: Socket | null = null;
  private currentToken: string | null = null;
  private rejectedToken: string | null = null;
  private currentCmpUuid: string | null = null;
  private joinedOrPendingCmpUuid: string | null = null;
  private readonly socketUrl: string;
  private readonly subscriptions = new Subscription();
  private readonly eventListeners = new Map<string, Set<(data: any) => void>>();

  constructor(
    private sessionService: SessionService,
    private sharedDataService: SharedDataService
  ) {
    this.socketUrl = this.resolveSocketUrl(environment.apiUrl);

    this.subscriptions.add(
      this.sessionService.session$.subscribe((session) => {
        this.handleSessionChange(session);
      })
    );

    this.subscriptions.add(
      this.sharedDataService.selectedCompany$.subscribe((company) => {
        const cmpUuid = this.extractCmpUuid(company);
        if (cmpUuid && this.currentToken) {
          this.handleCompanyChange(cmpUuid);
        }
      })
    );
  }

  public listen<T = any>(eventName: string): Observable<T> {
    return new Observable<T>((observer) => {
      const handler = (data: T) => {
        observer.next(data);
      };

      let handlers = this.eventListeners.get(eventName);
      if (!handlers) {
        handlers = new Set();
        this.eventListeners.set(eventName, handlers);
      }
      handlers.add(handler);

      if (this.socket) {
        this.socket.on(eventName, handler);
      }

      return () => {
        if (this.socket) {
          this.socket.off(eventName, handler);
        }

        const registeredHandlers = this.eventListeners.get(eventName);
        if (registeredHandlers) {
          registeredHandlers.delete(handler);
          if (registeredHandlers.size === 0) {
            this.eventListeners.delete(eventName);
          }
        }
      };
    });
  }

  public onEvent<T = any>(eventName: string): Observable<T> {
    return this.listen<T>(eventName);
  }

  public emitEvent(eventName: string, data?: any): void {
    if (this.socket?.connected) {
      this.socket.emit(eventName, data);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.disconnect();
    this.eventListeners.clear();
  }

  private resolveSocketUrl(apiUrl: string): string {
    try {
      return new URL(apiUrl).origin;
    } catch {
      return apiUrl.replace(/\/api\/?$/, '');
    }
  }

  private extractCmpUuid(company: any): string | null {
    const raw = company?.cmp_uuid;
    return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : null;
  }

  private handleSessionChange(session: SessionData | null): void {
    const rawToken = session?.token;
    const nextToken = typeof rawToken === 'string' && rawToken.trim().length > 0 ? rawToken.trim() : null;
    const nextCmpUuid = this.extractCmpUuid(session?.company);

    if (!nextToken) {
      this.currentToken = null;
      this.rejectedToken = null;
      this.currentCmpUuid = null;
      this.disconnect();
      return;
    }

    if (nextToken === this.rejectedToken) {
      if (nextCmpUuid) {
        this.currentCmpUuid = nextCmpUuid;
      }
      return;
    }

    this.rejectedToken = null;

    const tokenChanged = nextToken !== this.currentToken;
    this.currentToken = nextToken;

    if (tokenChanged) {
      this.currentCmpUuid = nextCmpUuid;
      this.disconnect();
      this.connect();
      return;
    }

    if (!this.socket) {
      if (nextCmpUuid) {
        this.currentCmpUuid = nextCmpUuid;
      }
      this.connect();
      return;
    }

    if (nextCmpUuid) {
      this.handleCompanyChange(nextCmpUuid);
    }
  }

  private handleCompanyChange(cmpUuid: string): void {
    this.currentCmpUuid = cmpUuid;

    if (this.socket?.connected && this.joinedOrPendingCmpUuid !== cmpUuid) {
      this.joinCompanyRoom(cmpUuid);
    }
  }

  private connect(): void {
    if (!this.currentToken || this.currentToken === this.rejectedToken) {
      return;
    }

    const socket = io(this.socketUrl, {
      transports: ['websocket'],
      withCredentials: true,
      autoConnect: true,
      auth: (cb) => {
        const payload: { token: string | null; cmp_uuid?: string } = {
          token: this.currentToken
        };
        if (this.currentCmpUuid) {
          payload.cmp_uuid = this.currentCmpUuid;
        }
        cb(payload);
      }
    });

    socket.on('connect', () => {
      this.joinedOrPendingCmpUuid = null;
      if (this.currentCmpUuid) {
        this.joinCompanyRoom(this.currentCmpUuid);
      }
    });

    socket.on('connect_error', (err: Error) => {
      console.error('Socket connection error:', err.message);
      if (err.message === 'Unauthorized') {
        this.rejectedToken = this.currentToken;
        this.disconnect();
      }
    });

    this.eventListeners.forEach((handlers, eventName) => {
      handlers.forEach((handler) => {
        socket.on(eventName, handler);
      });
    });

    this.socket = socket;
  }

  private joinCompanyRoom(cmpUuid: string): void {
    if (!this.socket?.connected) {
      return;
    }

    this.joinedOrPendingCmpUuid = cmpUuid;
    this.socket.emit('join-company', cmpUuid, (res?: JoinCompanyAck) => {
      if (res?.ok === true) {
        return;
      }

      if (this.joinedOrPendingCmpUuid === cmpUuid) {
        this.joinedOrPendingCmpUuid = null;
      }
      console.warn('Error al suscribirse a la sala de la empresa:', res?.error || 'Error desconocido');
    });
  }

  private disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    this.joinedOrPendingCmpUuid = null;
  }
}
