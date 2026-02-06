import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Register } from './register';
import { SharedModule } from '../../../shared/shared-module';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authServiceMock: any;
  let routerMock: any;

  beforeEach(async () => {
    authServiceMock = {
      register: vi.fn(),
    };

    routerMock = {
      navigate: vi.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [Register],
      imports: [SharedModule, BrowserAnimationsModule],
      providers: [
        { provide: Auth, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
      confirmPassword: 'Password123',
    });
  });

  it('should set loading to true when form is submitted', () => {
    authServiceMock.register.mockReturnValue(of({}));

    const formData = {
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    component.onFormSubmit(formData);

    expect(component.loading).toBe(true);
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

    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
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
    expect(routerMock.navigate).not.toHaveBeenCalled();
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
