import { Component } from '@angular/core';
import { Auth } from './core/services';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { User } from './core/models';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss'
})
export class App {
  currentUser$: Observable<User | null>;

  constructor(
    private authService: Auth,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  onLogout(): void {
    const snackBarRef = this.snackBar.open(
      'Are you sure you want to logout?',
      'Confirm',
      {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      }
    );
    snackBarRef.onAction().subscribe(() => {
      this.authService.logout().subscribe({
        next: () => {
          this.router.navigate(['/posts']);
          this.snackBar.open('Logged out successfully', 'Close', {
            duration: 3000,
          });
        },
        error: () => {
          this.router.navigate(['/posts']);
          this.snackBar.open('Logged out (session ended)', 'Close', {
            duration: 3000,
          });
        },
      });
    });
  }
}
