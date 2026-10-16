import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { AppPermissionsService } from '../../core/services/app-permissions.service';

/**
 * @description Directiva estructural para el control de acceso en la interfaz de usuario basado en permisos (`RBAC`).
 * Evalúa si el usuario activo cuenta con el permiso identificado por el slug (`*appHasPermission="'slug_permiso'"`).
 * Si el usuario posee el permiso, instancia la plantilla en el DOM; caso contrario, limpia el contenedor destruyendo el elemento.
 */
@Directive({
  selector: '[appHasPermission]',
  standalone: true
})
export class HasPermissionDirective {

  // Inyección de dependencias moderna
  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);
  private permissionsService = inject(AppPermissionsService);

  @Input() set appHasPermission(slug: string) {
    this.updateView(slug);
  }

  private updateView(slug: string) {
    // 1. Verificamos con el servicio
    const hasAccess = this.permissionsService.hasPermission(slug);

    // 2. Manipulamos el DOM
    if (hasAccess) {
      // Si tiene permiso y no está pintado, lo pintamos
      if (this.viewContainer.length === 0) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    } else {
      // Si no tiene permiso, limpiamos el contenedor (elimina el elemento del DOM)
      this.viewContainer.clear();
    }
  }

}
