import { Component } from '@angular/core';
import { FieldConfig } from '../../../shared/models';
import { loginForm } from '../../../shared/components/dynamic-form/form.config';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { LoginRequest } from '../../../core/models';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './../auth.scss',
})
export class Login {
  formFields: FieldConfig[] = loginForm;
  loading = false;
  errorMessage = '';

  constructor(
    private authService: Auth,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  onFormSubmit(formData: any): void {
    this.loading = true;
    this.errorMessage = '';

    const loginData: LoginRequest = {
      email: formData.email,
      password: formData.password
    };

    this.authService.login(loginData).subscribe({
      next: (response)=> {
        this.loading = false;
        this.snackBar.open(`Welcome ${response.user.email.slice(0, response.user.email.indexOf('@'))}!` ,'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        this.router.navigate(['/posts']);

      },
      error: (error) => {
        console.error('Login failed:', error);
        this.loading = false;
        this.errorMessage =  error.error?.message || 'Login failed. Please check your credentials and try again.';
      }
    })
  }
}
