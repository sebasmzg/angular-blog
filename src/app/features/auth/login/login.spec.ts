import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Login]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  describe('LoginComponent', () => {
  // 1. Setup básico
  it('should create', () => {});
  // 2. Formulario
  it('should initialize form with empty fields', () => {});
  it('should mark email as invalid when empty', () => {});
  it('should mark email as invalid when format is wrong', () => {});
  it('should mark password as invalid when empty', () => {});
  it('should mark password as invalid when less than 6 characters', () => {});
  it('should mark form as valid when all fields are valid', () => {});
  // 3. Sumisión del formulario
  it('should not call authService.login() when form is invalid', () => {});
  it('should call authService.login() when form is valid', () => {});
  it('should navigate to /posts on successful login', () => {});
  it('should display error message on login failure', () => {});
  it('should disable submit button while loading', () => {});
});
});
