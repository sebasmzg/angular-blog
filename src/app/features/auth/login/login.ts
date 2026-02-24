import { Component, ViewChild } from '@angular/core';
import { FieldConfig } from '../../../shared/models';
import { loginForm } from '../../../shared/components/dynamic-form/form.config';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { LoginRequest } from '../../../core/models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DynamicForm } from '../../../shared/components/dynamic-form/dynamic-form';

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

  @ViewChild(DynamicForm) dynamicForm!: DynamicForm;

  constructor(
    private authService: Auth,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

  onFormSubmit(formData: any): void {
    this.loading = true;
    this.errorMessage = '';

    const loginData: LoginRequest = {
      email: formData.email,
      password: formData.password,
    };

    this.authService.login(loginData).subscribe({
      next: (response) => {
        this.loading = false;
        this.snackBar.open(
          `Welcome ${response.user.email.slice(0, response.user.email.indexOf('@'))}!`,
          'Close',
          {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          },
        );
        this.router.navigate(['/posts']);
      },
      error: (error) => {
        console.error('Login failed:', error);
        this.loading = false;
        if (error.status === 400 && typeof error.error === 'object') {
          this.mapServerErrors(error.error);
        }
      },
    });
  }

  private mapServerErrors(errors: any) {
    const errorMap: Record<string, string> = {};

    Object.keys(errors).forEach((key) => {
      errorMap[key] = Array.isArray(errors[key]) ? errors[key][0] : errors[key];
    });

    this.dynamicForm.setExternalErrors(errorMap);
  }
}
