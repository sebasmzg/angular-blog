import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';
import { Notification } from '../services/notification';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);
  const snackbar = inject(Notification);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/auth/login']);
  snackbar.show('You must be logged in to access this page.');
  return false;
};
