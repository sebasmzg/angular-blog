import { Injectable } from '@angular/core';
import { Api } from './api';
import { Storage } from './storage';
import { LoginRequest, LoginResponse, RegisterRequest, User } from '../models';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private apiService: Api,
    private storageService: Storage,
    private snackBar: MatSnackBar,
  ) {
    const storedUser = this.storageService.getUser();
    if (storedUser) {
      this.currentUserSubject.next(storedUser);
    }
  }

  /**
   * Register a new user
   * @param data - Registration data
   * @return Observable with the registration response
   */
  register(data: RegisterRequest): Observable<User> {
    return this.apiService.post<User>('/register/', data);
  }

  /**
   * Login user
   * @param email - User email
   * @param password - User password
   * @return Observable with the login response
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.apiService.post<LoginResponse>('/login/', credentials).pipe(
      tap((response) => {
        this.storageService.saveToken(response.token);
        this.storageService.saveUser(response.user);
        this.currentUserSubject.next(response.user);
      }),
    );
  }

  /**
   * Logout user
   * clears stored token and user data
   * @return void
   */
  logout(): Observable<void> {
    return this.apiService.post<void>('/logout/', {}).pipe(
      tap({
        next: () => {
          this.clearUserData();
          this.snackBar.open('Logged out successfully', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        },
        error: () => {
          this.clearUserData();
          this.snackBar.open('Logged out successfully', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        },
      }),
    );
  }
  private clearUserData(): void {
    this.storageService.clear();
    this.currentUserSubject.next(null);
  }

  /**
   * Verify if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.storageService.getToken() !== null;
  }
  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
  /**
   * Get stored token
   */
  getToken(): string | null {
    return this.storageService.getToken();
  }
}
