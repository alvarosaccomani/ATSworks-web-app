import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject, signal } from '@angular/core';
import { AppPermissionsService } from '../../core/services/app-permissions.service';

/**
 * @description Directiva estructural para el control de acceso en la interfaz de usuario basado en permisos (`RBAC`).
 * Evalúa de forma reactiva si el usuario activo cuenta con el permiso identificado por el slug (`*appHasPermission="'slug_permiso'"`).
 * Si el usuario posee el permiso, instancia la plantilla en el DOM; caso contrario, limpia el contenedor destruyendo el elemento.
 */
@Directive({
  selector: '[appHasPermission]',
  standalone: true
})
export class HasPermissionDirective {

  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly permissionsService = inject(AppPermissionsService);

  private readonly requiredPermission = signal<string | string[] | null | undefined>(null);
  private hasView = false;

  @Input() set appHasPermission(slug: string | string[] | null | undefined) {
    this.requiredPermission.set(slug);
  }

  constructor() {
    effect(() => {
      const slug = this.requiredPermission();
      // Track the permissions signal reactively on login, company switch, and logout
      this.permissionsService.permissions();

      const hasAccess = Array.isArray(slug)
        ? this.permissionsService.hasAnyPermission(slug)
        : typeof slug === 'string' && slug.length > 0
          ? this.permissionsService.hasPermission(slug)
          : false;

      if (hasAccess && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!hasAccess && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }

}
