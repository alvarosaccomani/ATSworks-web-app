import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../services/session.service';

/**
 * @description Guard de navegación funcional encargado del control de acceso basado en roles (RBAC).
 * Verifica la existencia de una sesión autenticada con token JWT válido, corrobora la asignación
 * de una empresa activa y contrasta los roles del usuario contra el rol requerido en la ruta (`admin` o `cliente`).
 * Si el acceso no está permitido, redirige al flujo correspondiente o a la pantalla de login.
 * 
 * @param route Instantánea de la ruta activa (`ActivatedRouteSnapshot`) conteniendo la metadata de seguridad en `data['role']`.
 * @param state Estado actual de la navegación (`RouterStateSnapshot`) con la URL de destino solicitada.
 * @returns {boolean | UrlTree} `true` si el acceso es concedido, o un `UrlTree` de redirección (`/auth/login`, `/admin/user/no-company`, `/customer/customer-works` o `/admin/user/dashboard`).
 */
export const roleGuard: CanActivateFn = (route, state) => {
  const sessionService = inject(SessionService);
  const router = inject(Router);
  
  // Obtenemos el rol requerido de la data de la ruta
  const requiredRole = route.data['role']; // 'admin' o 'cliente'
  
  // 1. Verificamos si el usuario está autenticado (tiene token)
  const token = sessionService.getToken();
  if (!token) {
    return router.parseUrl('/auth/login');
  }

  // 2. Si va a "no-company", permitimos el paso si está logueado
  if (state.url.includes('no-company')) {
    return true;
  }

  // 3. Obtenemos la empresa actual y sus roles
  const currentCompany = sessionService.getCompany();
  
  // 4. Si no hay empresa seleccionada, lo mandamos a elegir una (no-company)
  if (!currentCompany) {
    return router.parseUrl('/admin/user/no-company');
  }

  const userRoles = currentCompany.roles?.map((r: any) => r.rol_name.toLowerCase()) || [];

  // 5. Verificamos si el usuario tiene el rol necesario
  const hasAccess = userRoles.some((role: string) => role.includes(requiredRole));

  if (hasAccess) {
    return true;
  }

  // Redirección lógica si no tiene acceso pero tiene otros roles
  if (requiredRole === 'admin' && userRoles.some((role: string) => role.includes('cliente'))) {
    return router.parseUrl('/customer/customer-works');
  }

  if (requiredRole === 'cliente' && userRoles.some((role: string) => !role.includes('cliente'))) {
    return router.parseUrl('/admin/user/dashboard');
  }

  // Por defecto, si no tiene el rol para esta sección, al login (o podrías mandarlo a un "unauthorized")
  return router.parseUrl('/auth/login');
};
