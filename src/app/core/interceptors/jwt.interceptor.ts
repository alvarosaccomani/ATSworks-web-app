import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SessionService } from '../services/session.service';
import { SharedDataService } from '../services/shared-data.service';

const PUBLIC_AUTH_PATHS = [
  '/login',
  '/register',
  '/confirm-account',
  '/forgot-password',
  '/reset-password',
  '/auth/sso/verify',
  '/auth/sso/config',
  '/auth/sso/log-auth'
];

function getBaseOrigin(): string {
  return typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://localhost';
}

function normalizePathname(pathname: string): string {
  const collapsed = pathname.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed;
}

function getApiRelativePath(requestUrl: string): string | null {
  try {
    const baseOrigin = getBaseOrigin();
    const apiUrl = new URL(environment.apiUrl, baseOrigin);
    const reqUrl = new URL(requestUrl, baseOrigin);

    if (reqUrl.origin !== apiUrl.origin) {
      return null;
    }

    const apiPath = normalizePathname(apiUrl.pathname);
    const reqPath = normalizePathname(reqUrl.pathname);

    if (apiPath === '/') {
      return reqPath;
    }

    if (reqPath === apiPath) {
      return '/';
    }

    if (reqPath.startsWith(`${apiPath}/`)) {
      return reqPath.slice(apiPath.length) || '/';
    }

    return null;
  } catch {
    return null;
  }
}

function isPublicAuthEndpoint(apiRelativePath: string): boolean {
  const normalized = normalizePathname(apiRelativePath).toLowerCase();
  return PUBLIC_AUTH_PATHS.some(
    (publicPath) => normalized === publicPath || normalized.startsWith(`${publicPath}/`)
  );
}

/**
 * @description Functional HTTP interceptor for outgoing `HttpClient` requests.
 * Attaches the `Authorization: Bearer <token>` header exclusively to protected requests targeting
 * `environment.apiUrl` (excluding public auth endpoints) and handles centralized 401 session expiration.
 *
 * @param req Outgoing HTTP request (`HttpRequest<unknown>`).
 * @param next Next handler in the interceptor chain (`HttpHandlerFn`).
 * @returns {Observable<HttpEvent<unknown>>} Observable stream of HTTP events.
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const sessionService = inject(SessionService);
  const sharedDataService = inject(SharedDataService);
  const router = inject(Router);

  const apiRelativePath = getApiRelativePath(req.url);
  const isApiRequest = apiRelativePath !== null;
  const isProtectedApiRequest = isApiRequest && !isPublicAuthEndpoint(apiRelativePath);

  let outgoingReq = req;

  if (isProtectedApiRequest) {
    let token = sessionService.getToken();

    if (!token && typeof localStorage !== 'undefined') {
      try {
        const rawLocalStorage = localStorage.getItem('session');
        if (rawLocalStorage) {
          token = JSON.parse(rawLocalStorage)?.token ?? null;
        }
      } catch {
        token = null;
      }
    }

    if (token) {
      outgoingReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
  }

  return next(outgoingReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isProtectedApiRequest
      ) {
        sessionService.clearSession();
        sharedDataService.setSelectedCompany(null);

        if (!router.url.startsWith('/auth')) {
          void router.navigate(['/auth/login']);
        }
      }

      return throwError(() => error);
    })
  );
};
