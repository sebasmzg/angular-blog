import { Component } from '@angular/core';
import { FieldConfig } from '../../../shared/models';
import { registerForm } from '../../../shared/components/dynamic-form/form.config';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { RegisterRequest } from '../../../core/models';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  formFields: FieldConfig[] = registerForm;
  loading = false;
  errorMessage = '';

  constructor(
    private authServie: Auth,
    private router: Router
  ) { }

  onFormSubmit(formData: any): void {
    this.loading = true;
    this.errorMessage = '';

    const registerData: RegisterRequest = {
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword
    };

    this.authServie.register(registerData).subscribe({
      next: (response)=>{
        console.log('Registration successful:', response);
        this.loading = false;
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Registration failed:', error);
        this.loading = false;
        this.errorMessage =  error.error?.message || 'Registration failed. Please check your details and try again.';
      }
    })
  }
}
