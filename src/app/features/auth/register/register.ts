import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { FieldConfig } from '../../../shared/models';
import { registerForm } from '../../../shared/components/dynamic-form/form.config';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { RegisterRequest } from '../../../core/models';
import { ValidatorFn } from '@angular/forms';
import { passwordMatchValidator } from '../../../shared/validators/password-match.validator';
import { DynamicForm } from '../../../shared/components/dynamic-form/dynamic-form';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrl: './../auth.scss',
})
export class Register implements AfterViewInit {
  @ViewChild('dynamicForm') dynamicForm!: DynamicForm;

  formFields: FieldConfig[] = registerForm;
  formValidators: ValidatorFn[] = [passwordMatchValidator()];
  loading = false;
  errorMessage = '';

  constructor(
    private authService: Auth,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngAfterViewInit(): void {
    this.dynamicForm.form.setValidators(this.formValidators);
    this.dynamicForm.form.updateValueAndValidity();
  }

  onFormSubmit(formData: any): void {
    this.loading = true;
    this.errorMessage = '';

    const registerData: RegisterRequest = {
      email: formData.email,
      password: formData.password,
    };

    this.authService.register(registerData).subscribe({
      next: (response) => {
        this.loading = false;
        this.snackBar.open('Registration successful!' ,'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.loading = false;
        if (error.status === 400 && typeof error.error === 'object') {
          this.mapServerErrors(error.error);
        }
      }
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
