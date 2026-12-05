import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UpdateService {
  private updateAvailableSubject = new BehaviorSubject<boolean>(false);
  public updateAvailable$: Observable<boolean> = this.updateAvailableSubject.asObservable();

  private waitingWorker: ServiceWorker | null = null;
  private isRefreshing = false;
  private isUpdatePromptActive = false;

  constructor(private ngZone: NgZone) {
    if ('serviceWorker' in navigator && environment.production) {
      this.initServiceWorker();
    }
  }

  private initServiceWorker(): void {
    // 1. Controllerchange listener: reload only when replacing an existing controller (skip first-visit claim)
    let hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) {
        hadController = true;
        return;
      }
      if (this.isRefreshing) return;
      this.isRefreshing = true;
      window.location.reload();
    });

    // 2. Register Service Worker without forced startup updates
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        // Case A: A worker is already waiting (e.g. from a previous session or page navigation)
        if (registration.waiting) {
          this.promptUserForUpdate(registration.waiting);
          return;
        }

        // Case B: A worker is currently installing
        if (registration.installing) {
          this.trackInstallingWorker(registration.installing);
        }

        // Case C: A new worker update is found in the background
        registration.addEventListener('updatefound', () => {
          if (registration.installing) {
            this.trackInstallingWorker(registration.installing);
          }
        });

        // Check for updates when user returns to the tab (without spamming on startup)
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            registration.update().catch((err) => {
              console.warn('[UpdateService] Error checking for updates on tab focus:', err);
            });
          }
        });
      })
      .catch((error) => {
        console.error('[UpdateService] Error registering Service Worker:', error);
      });
  }

  private trackInstallingWorker(worker: ServiceWorker): void {
    worker.addEventListener('statechange', () => {
      // Prompt only once installed and an existing active controller is present (real update)
      if (worker.state === 'installed' && navigator.serviceWorker.controller) {
        this.promptUserForUpdate(worker);
      }
    });
  }

  private promptUserForUpdate(worker: ServiceWorker): void {
    this.waitingWorker = worker;

    // Deduplicate notifications to prevent multiple modal / banner openings
    if (this.isUpdatePromptActive) return;
    this.isUpdatePromptActive = true;

    this.ngZone.run(() => {
      this.updateAvailableSubject.next(true);
    });
  }

  public reloadApp(): void {
    if (this.waitingWorker) {
      this.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      return;
    }

    // Fallback: search registration if waitingWorker reference was lost
    navigator.serviceWorker.getRegistration().then((registration) => {
      if (registration?.waiting) {
        this.waitingWorker = registration.waiting;
        this.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } else {
        window.location.reload();
      }
    });
  }

  public dismissUpdate(): void {
    this.isUpdatePromptActive = false;
    this.updateAvailableSubject.next(false);
  }
}
