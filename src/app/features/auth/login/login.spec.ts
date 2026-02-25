import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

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
        MatIconModule,
        MatSnackBarModule,
        NoopAnimationsModule,
        RouterTestingModule
      ],
      providers: [
        { provide: Auth, useValue: authServiceMock }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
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

  describe('Initialization', () => {
    it('should initialize with login form fields', () => {
      expect(component.formFields).toBeDefined();
      expect(component.formFields.length).toBeGreaterThan(0);
      expect(component.loading).toBe(false);
      expect(component.errorMessage).toBe('');
    });
  });

  describe('onFormSubmit - Success', () => {
    it('should call authService.login() with correct data', () => {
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

    it('should set loading to false after successful submission', () => {
      const mockResponse = { token: 'fake-token', user: { email: 'test@example.com' } };
      authServiceMock.login.mockReturnValue(of(mockResponse));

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
    });
  });

  describe('onFormSubmit - Error', () => {
    it('should reset errorMessage before submission', () => {
      const mockResponse = { token: 'test-token', user: { email: 'test@test.com' } };
      component.errorMessage = 'Previous error';
      authServiceMock.login.mockReturnValue(of(mockResponse));

      const formData = {
        email: 'test@example.com',
        password: 'Password123'
      };

      component.onFormSubmit(formData);

      expect(component.errorMessage).toBe('');
    });
  });

  describe('Template Rendering', () => {
    it('should render dynamic form', () => {
      const compiled = fixture.nativeElement;
      const dynamicForm = compiled.querySelector('app-dynamic-form');

      expect(dynamicForm).toBeTruthy();
    });

    it('should render welcome title', () => {
      const compiled = fixture.nativeElement;
      const titleElement = compiled.querySelector('.auth-card__title');

      expect(titleElement).toBeTruthy();
      expect(titleElement.textContent).toContain('Welcome');
    });

    it('should render sign up link', () => {
      const compiled = fixture.nativeElement;
      const linkElement = compiled.querySelector('.auth-card__footer a');

      expect(linkElement).toBeTruthy();
      expect(linkElement.textContent).toContain('Sign Up');
    });
  });

  // ============================================
  // Edge Cases - Form Fields
  // ============================================
  describe('Edge Cases - Form Fields', () => {
    it('should have email and password fields', () => {
      const fieldNames = component.formFields.map(f => f.name);
      expect(fieldNames).toContain('email');
      expect(fieldNames).toContain('password');
    });

    it('should have both fields as required', () => {
      const requiredFields = component.formFields.filter(f => f.required);
      expect(requiredFields.length).toBe(2);
    });

    it('should have correct field types', () => {
      const emailField = component.formFields.find(f => f.name === 'email');
      const passwordField = component.formFields.find(f => f.name === 'password');
      
      expect(emailField?.type).toBe('email');
      expect(passwordField?.type).toBe('password');
    });
  });

  // ============================================
  // Edge Cases - State
  // ============================================
  describe('Edge Cases - State', () => {
    it('should have loading default to false', () => {
      expect(component.loading).toBe(false);
    });

    it('should accept loading input', () => {
      component.loading = true;
      expect(component.loading).toBe(true);
    });

    it('should have errorMessage default to empty string', () => {
      expect(component.errorMessage).toBe('');
    });

    it('should accept errorMessage input', () => {
      component.errorMessage = 'Test error';
      expect(component.errorMessage).toBe('Test error');
    });
  });

  // ============================================
  // Edge Cases - Authentication
  // ============================================
  describe('Edge Cases - Authentication', () => {
    it('should handle successful login response', () => {
      const mockResponse = { token: 'test-token', user: { email: 'user@test.com' } };
      authServiceMock.login.mockReturnValue(of(mockResponse));

      component.onFormSubmit({
        email: 'user@test.com',
        password: 'password123'
      });

      expect(router.navigate).toHaveBeenCalled();
    });

    it('should reset loading after any successful response', () => {
      const mockResponse = { token: 'test-token', user: { email: 'test@test.com' } };
      component.loading = true;
      authServiceMock.login.mockReturnValue(of(mockResponse));

      component.onFormSubmit({
        email: 'test@test.com',
        password: 'password'
      });

      expect(component.loading).toBe(false);
    });
  });
});
