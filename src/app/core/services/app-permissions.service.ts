import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SessionService } from './session.service';
import { SharedDataService } from './shared-data.service';
import { extractPermissionsFromSession } from '../utils/permissions.util';

@Injectable({
  providedIn: 'root'
})
export class AppPermissionsService {

  private readonly _sessionService = inject(SessionService);
  private readonly _sharedDataService = inject(SharedDataService);

  private readonly session = toSignal(this._sessionService.session$, {
    initialValue: this._sessionService.getCurrentSession()
  });

  private readonly selectedCompany = toSignal(this._sharedDataService.selectedCompany$, {
    initialValue: null
  });

  public readonly permissions = computed<Set<string>>(() =>
    extractPermissionsFromSession(this.session(), this.selectedCompany())
  );

  /**
   * Checks whether the current active session and company grant the given permission slug.
   */
  public hasPermission(slug: string): boolean {
    if (!slug) {
      return false;
    }
    return this.permissions().has(slug);
  }

  /**
   * Checks whether the current active session and company grant at least one of the given permission slugs.
   */
  public hasAnyPermission(slugs: string[]): boolean {
    if (!Array.isArray(slugs) || slugs.length === 0) {
      return false;
    }
    const currentPermissions = this.permissions();
    return slugs.some((slug) => currentPermissions.has(slug));
  }
}
