import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';

import { Register } from './register';
import { DynamicForm } from '../../../shared/components/dynamic-form/dynamic-form';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authServiceMock: any;
  let router: Router;

  beforeEach(async () => {
    authServiceMock = {
      register: vi.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [Register, DynamicForm],
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        MatCheckboxModule,
        MatRadioModule,
        NoopAnimationsModule,
        RouterTestingModule
      ],
      providers: [
        { provide: Auth, useValue: authServiceMock }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with register form fields', () => {
    expect(component.formFields).toBeDefined();
    expect(component.formFields.length).toBeGreaterThan(0);
    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBe('');
  });

  it('should call authService.register on form submit with valid data', () => {
    const mockResponse = { message: 'User registered successfully' };
    authServiceMock.register.mockReturnValue(of(mockResponse));

    const formData = {
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    component.onFormSubmit(formData);

    expect(authServiceMock.register).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'Password123',
    });
  });

  it('should set loading to false after form submission completes', () => {
    authServiceMock.register.mockReturnValue(of({}));

    const formData = {
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    component.loading = true; 
    component.onFormSubmit(formData);

    expect(component.loading).toBe(false);
  });

  it('should navigate to login on successful registration', () => {
    const mockResponse = { message: 'User registered successfully' };
    authServiceMock.register.mockReturnValue(of(mockResponse));

    const formData = {
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    component.onFormSubmit(formData);

    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
    expect(component.loading).toBe(false);
  });

  it('should display error message on registration failure', () => {
    const mockError = {
      error: { message: 'Email already exists' },
    };
    authServiceMock.register.mockReturnValue(throwError(() => mockError));

    const formData = {
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    component.onFormSubmit(formData);

    expect(component.errorMessage).toBe('Email already exists');
    expect(component.loading).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should display default error message when error has no message', () => {
    const mockError = { error: {} };
    authServiceMock.register.mockReturnValue(throwError(() => mockError));

    const formData = {
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    component.onFormSubmit(formData);

    expect(component.errorMessage).toBe(
      'Registration failed. Please check your details and try again.',
    );
    expect(component.loading).toBe(false);
  });

  it('should clear error message when form is submitted', () => {
    component.errorMessage = 'Previous error';
    authServiceMock.register.mockReturnValue(of({}));

    const formData = {
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    component.onFormSubmit(formData);

    expect(component.errorMessage).toBe('');
  });

  it('should render error message in template when errorMessage is set', () => {
    component.errorMessage = 'Test error message';
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const errorElement = compiled.querySelector('.register__error mat-error');

    expect(errorElement).toBeTruthy();
    expect(errorElement.textContent).toContain('Test error message');
  });

  it('should render loading message when loading is true', () => {
    component.loading = true;
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const loadingElement = compiled.querySelector('.register__loading p');

    expect(loadingElement).toBeTruthy();
    expect(loadingElement.textContent).toContain('Signing up...');
  });

  it('should render dynamic form with correct props', () => {
    const compiled = fixture.nativeElement;
    const dynamicForm = compiled.querySelector('app-dynamic-form');

    expect(dynamicForm).toBeTruthy();
  });
});
