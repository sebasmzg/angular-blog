import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { FieldConfig } from '../../../shared/models';
import { registerForm } from '../../../shared/components/dynamic-form/form.config';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { RegisterRequest } from '../../../core/models';
import { ValidatorFn } from '@angular/forms';
import { passwordMatchValidator } from '../../../shared/validators/password-match.validator';
import { DynamicForm } from '../../../shared/components/dynamic-form/dynamic-form';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrl: './register.scss',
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
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Registration failed. Please check your details and try again.';
      },
    });
  }
}
