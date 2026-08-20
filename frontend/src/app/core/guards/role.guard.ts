import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Role } from '../models/models';

export function roleGuard(roles: Role[]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isAuthenticated()) {
      auth.clearSession();
      return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
    }
    const role = auth.user()?.role;
    if (role && roles.includes(role)) {
      return true;
    }
    return router.parseUrl(auth.homePath());
  };
}

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) {
    return true;
  }
  auth.clearSession();
  return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
};

export const guestGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return true;
  }
  const redirect = route.queryParamMap.get('redirect');
  if (redirect?.startsWith('/')) {
    return router.parseUrl(redirect);
  }
  return router.parseUrl(auth.homePath());
};
