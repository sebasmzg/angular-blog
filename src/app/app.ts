import { Component } from '@angular/core';
import { Auth } from './core/services';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize, Observable } from 'rxjs';
import { User } from './core/models';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss',
})
export class App {
  currentUser$: Observable<User | null>;
  isLoggingOut = false;

  constructor(
    private authService: Auth,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  onLogout(): void {
    if (this.isLoggingOut) return;

    const snackBarRef = this.snackBar.open('Are you sure you want to logout?', 'Confirm', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
    snackBarRef.onAction().subscribe(() => {
      this.authService
        .logout()
        .pipe(finalize(() => (this.isLoggingOut = false)))
        .subscribe({
          next: () => {
            this.router.navigate(['/posts']);
          },
          error: () => {
            this.router.navigate(['/posts']);
          },
        });
    });
  }
}
