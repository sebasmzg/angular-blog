import { Component } from '@angular/core';
import { Auth } from './core/services';
import { Router } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { User } from './core/models';
import { Notification } from './core/services/notification';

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
    private notification: Notification,
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  onLogout(): void {
    if (this.isLoggingOut) return;

    this.notification
      .confirm('Logout', 'Are you sure you want to logout?')
      .subscribe((confirmed) => {
        if (confirmed) {
          this.executeLogout();
        }
      });
  }

  private executeLogout(): void {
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
  }
}
