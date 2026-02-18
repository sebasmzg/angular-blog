import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';

import { Login } from './login';
import { DynamicForm } from '../../../shared/components/dynamic-form/dynamic-form';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Auth } from '../../../core/services';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authServiceMock: any;
  let router: Router;

  beforeEach(async () => {
    authServiceMock = {
      login: vi.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [Login, DynamicForm],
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
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with login form fields', () => {
    expect(component.formFields).toBeDefined();
    expect(component.formFields.length).toBeGreaterThan(0);
    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBe('');
  });

  it('should call authService.login() when form is submitted with valid data', () => {
    const mockResponse = { token: 'fake-token', user: { email: 'test@example.com' } };
    authServiceMock.login.mockReturnValue(of(mockResponse));

    const formData = {
      email: 'test@example.com',
      password: 'Password123'
    };

    component.onFormSubmit(formData);

    expect(authServiceMock.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'Password123'
    });
  });

  it('should set loading to false after form submission completes', () => {
    authServiceMock.login.mockReturnValue(of({}));

    const formData = {
      email: 'test@example.com',
      password: 'Password123'
    };

    component.loading = true;
    component.onFormSubmit(formData);

    expect(component.loading).toBe(false);
  });

  it('should navigate to /posts on successful login', () => {
    const mockResponse = { token: 'fake-token', user: { email: 'test@example.com' } };
    authServiceMock.login.mockReturnValue(of(mockResponse));

    const formData = {
      email: 'test@example.com',
      password: 'Password123'
    };

    component.onFormSubmit(formData);

    expect(router.navigate).toHaveBeenCalledWith(['/posts']);
    expect(component.loading).toBe(false);
  });

  it('should display error message on login failure', () => {
    const mockError = {
      error: { message: 'Invalid credentials' }
    };
    authServiceMock.login.mockReturnValue(throwError(() => mockError));

    const formData = {
      email: 'test@example.com',
      password: 'wrongpassword'
    };

    component.onFormSubmit(formData);

    expect(component.errorMessage).toBe('Invalid credentials');
    expect(component.loading).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should display default error message when error has no message', () => {
    const mockError = { error: {} };
    authServiceMock.login.mockReturnValue(throwError(() => mockError));

    const formData = {
      email: 'test@example.com',
      password: 'Password123'
    };

    component.onFormSubmit(formData);

    expect(component.errorMessage).toBe(
      'Login failed. Please check your credentials and try again.'
    );
    expect(component.loading).toBe(false);
  });

  it('should clear error message when form is submitted', () => {
    component.errorMessage = 'Previous error';
    authServiceMock.login.mockReturnValue(of({}));

    const formData = {
      email: 'test@example.com',
      password: 'Password123'
    };

    component.onFormSubmit(formData);

    expect(component.errorMessage).toBe('');
  });

  it('should render error message in template when errorMessage is set', () => {
    component.errorMessage = 'Invalid credentials';
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const errorElement = compiled.querySelector('.login__error mat-error');

    expect(errorElement).toBeTruthy();
    expect(errorElement.textContent).toContain('Invalid credentials');
  });

  it('should render loading message when loading is true', () => {
    component.loading = true;
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const loadingElement = compiled.querySelector('.login__loading p');

    expect(loadingElement).toBeTruthy();
    expect(loadingElement.textContent).toContain('Signing in...');
  });

  it('should not render loading message when loading is false', () => {
    component.loading = false;
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const loadingElement = compiled.querySelector('.login__loading');

    expect(loadingElement).toBeFalsy();
  });

  it('should not render error message when errorMessage is empty', () => {
    component.errorMessage = '';
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const errorElement = compiled.querySelector('.login__error');

    expect(errorElement).toBeFalsy();
  });

  it('should render dynamic form with correct props', () => {
    const compiled = fixture.nativeElement;
    const dynamicForm = compiled.querySelector('app-dynamic-form');

    expect(dynamicForm).toBeTruthy();
  });

  it('should render login title', () => {
    const compiled = fixture.nativeElement;
    const titleElement = compiled.querySelector('.login__title');

    expect(titleElement).toBeTruthy();
    expect(titleElement.textContent).toContain('Sign in');
  });

  it('should render sign up link', () => {
    const compiled = fixture.nativeElement;
    const linkElement = compiled.querySelector('.login__footer a');

    expect(linkElement).toBeTruthy();
    expect(linkElement.textContent).toContain('Sign Up');
  });
});
