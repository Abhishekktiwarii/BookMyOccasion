import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const headers: Record<string, string> = {};
  if (token && auth.isTokenValid(token)) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return next(req.clone({ setHeaders: headers })).pipe(
    catchError((error: HttpErrorResponse) => {
      const message = error.error?.message || error.message || 'Request failed';
      const isAuthCall = req.url.includes('/api/auth/login')
        || req.url.includes('/api/auth/signup')
        || req.url.includes('/api/auth/forgot-password')
        || req.url.includes('/api/auth/me');
      if (error.status === 401 && !isAuthCall) {
        auth.clearSession();
        const redirect = router.url && router.url !== '/login' ? router.url : undefined;
        void router.navigate(['/login'], redirect ? { queryParams: { redirect } } : undefined);
      }
      return throwError(() => new Error(message));
    })
  );
};
