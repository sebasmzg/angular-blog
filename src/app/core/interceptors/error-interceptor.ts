import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Storage } from '../services/storage';
import { MatSnackBar } from '@angular/material/snack-bar';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const storageService = inject(Storage);
  const notifications = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error ocurred.';
      if (error.status === 400 && req.url.includes('/login')) {
        return throwError(() => error);
      }
      if (error.error instanceof ErrorEvent) {
        errorMessage = `Network error: ${error.error.message}`;
      } else {
        switch (error.status) {
          case 400:
            errorMessage = formatValidationError(error.error);
            break;
          case 401:
            storageService.clear();
            router.navigate(['/auth/login']);
            errorMessage = 'Session expired. Please login again.';
            break;
          case 403:
            errorMessage = 'You dont have permission to perform this action.';
            break;
          case 404:
            errorMessage = error.error?.message || 'Resource not found';
            break;
          case 500:
            errorMessage = 'Server error. Please try again.';
            break;
          default:
            errorMessage = error.error?.message || `Error: ${error.statusText}`;
        }
      }

      notifications.open(errorMessage, 'Close', {
        duration: 6000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar'],
      });

      console.error('HTTP Error:', {
        status: error.status,
        url: error.url,
        message: errorMessage,
        details: error.error,
      });
      return throwError(() => error);
    }),
  );
};

function formatValidationError(errors: Record<string, string[]> | null): string {
  if (!errors) return 'Validation error occurred.';

  if (errors['message']) return errors['message'][0];

  const fieldErrors = Object.entries(errors)
    .filter(([key]) => key !== 'message' && key !== 'detail')
    .map(([Fieldtype, messages]) => {
      const fieldName = formatFieldName(Fieldtype);
      const messageText = Array.isArray(messages) ? messages.join(' ') : String(messages);
      return `${fieldName}: ${messageText}`;
    });

  if (fieldErrors.length === 0) {
    return 'Invalid request data.';
  }

  if (fieldErrors.length === 1) {
    return fieldErrors[0];
  }

  return fieldErrors.join('\n');
}

function formatFieldName(field: string): string {
  return field
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
