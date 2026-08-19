import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const user = auth.user();
  const headers: Record<string, string> = {};
  if (user) {
    headers['X-User-Id'] = String(user.id);
  }
  return next(req.clone({ setHeaders: headers })).pipe(
    catchError((error: HttpErrorResponse) => {
      const message = error.error?.message || error.message || 'Request failed';
      return throwError(() => new Error(message));
    })
  );
};
