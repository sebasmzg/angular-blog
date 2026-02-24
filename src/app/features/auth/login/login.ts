import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { FieldConfig } from '../../../shared/models';
import { loginForm } from '../../../shared/components/dynamic-form/form.config';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { LoginRequest } from '../../../core/models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DynamicForm } from '../../../shared/components/dynamic-form/dynamic-form';
import { mapServerErrors } from '../../../shared/utils/form-errors.util';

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
    private cdr: ChangeDetectorRef,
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
        this.loading = false;
        setTimeout(() => {
          if (error.status === 400 && typeof error.error === 'object') {
            // Si el error es "non_field_errors", lo asignamos a errorMessage
            if (error.error.non_field_errors) {
              this.errorMessage = error.error.non_field_errors[0];
            } else {
              mapServerErrors(error.error, this.dynamicForm.form);
            }
          } else {
            this.errorMessage = 'Invalid email or password';
          }

          // Forzamos la detección de cambios para que el error aparezca sin hacer click
          this.cdr.detectChanges();
        });
      },
    });
  }
}
