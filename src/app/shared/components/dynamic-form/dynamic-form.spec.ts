import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicForm } from './dynamic-form';
import { FieldConfig, Fieldtype } from '../../models';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';

describe('DynamicForm', () => {
  let component: DynamicForm;
  let fixture: ComponentFixture<DynamicForm>;

  const mockTextFieldConfig: FieldConfig = {
    name: 'username',
    label: 'Username',
    type: Fieldtype.Text,
    required: true,
    placeholder: 'Enter username'
  };

  const mockEmailFieldConfig: FieldConfig = {
    name: 'email',
    label: 'Email',
    type: Fieldtype.Email,
    required: true,
    placeholder: 'Enter email'
  };

  const mockPasswordFieldConfig: FieldConfig = {
    name: 'password',
    label: 'Password',
    type: Fieldtype.Password,
    required: true,
    placeholder: 'Enter password'
  };
  const mockOptionalFieldConfig: FieldConfig = {
    name: 'bio',
    label: 'Bio',
    type: Fieldtype.Textarea,
    required: false,
    placeholder: 'Tell us about yourself'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DynamicForm],
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        MatCheckboxModule,
        MatRadioModule
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(DynamicForm);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.fields).toEqual([]);
    expect(component.title).toBe('');
  });

  it('should build form with provided fields', () => {
    component.fields = [mockTextFieldConfig, mockEmailFieldConfig];
    component.ngOnInit();
    expect(component.form).toBeDefined();
    expect(component.form.get('username')).toBeDefined();
    expect(component.form.get('email')).toBeDefined();
  });
  it('should initialize form controls with empty values', () => {
    component.fields = [mockTextFieldConfig];
    component.ngOnInit();
    expect(component.form.get('username')?.value).toBe('');
  });
  it('should add required validator when field is required', () => {
    component.fields = [mockTextFieldConfig];
    component.ngOnInit();
    const control = component.form.get('username');
    expect(control?.hasError('required')).toBe(true);
  });
  it('should not add required validator when field is optional', () => {
    component.fields = [mockOptionalFieldConfig];
    component.ngOnInit();
    const control = component.form.get('bio');
    expect(control?.hasError('required')).toBe(false);
  });
  it('should add email validator for email type fields', () => {
    component.fields = [mockEmailFieldConfig];
    component.ngOnInit();
    const control = component.form.get('email');
    control?.setValue('invalid-email');

    expect(control?.hasError('email')).toBe(true);
  });

  it('should mark form as invalid when required fields are empty', () => {
    component.fields = [mockTextFieldConfig, mockEmailFieldConfig];
    component.ngOnInit();
    expect(component.form.valid).toBe(false);
  });
  it('should mark form as valid when all required fields are filled', () => {
    component.fields = [mockTextFieldConfig, mockEmailFieldConfig];
    component.ngOnInit();
    component.form.get('username')?.setValue('testuser');
    component.form.get('email')?.setValue('test@example.com');
    expect(component.form.valid).toBe(true);
  });
  it('should validate email format', () => {
    component.fields = [mockEmailFieldConfig];
    component.ngOnInit();
    const emailControl = component.form.get('email');
    // Invalid email
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBe(true);
    // Valid email
    emailControl?.setValue('valid@example.com');
    expect(emailControl?.hasError('email')).toBe(false);
  });
  it('should allow optional fields to be empty', () => {
    component.fields = [mockOptionalFieldConfig];
    component.ngOnInit();
    expect(component.form.valid).toBe(true);
  });

  it('should emit formSubmit event when form is valid', () => {
    component.fields = [mockTextFieldConfig];
    component.ngOnInit();
    const emitSpy = vi.spyOn(component.formSubmit, 'emit');
    component.form.get('username')?.setValue('testuser');
    component.onSubmit();
    expect(emitSpy).toHaveBeenCalledWith({ username: 'testuser' });
  });
  it('should NOT emit formSubmit event when form is invalid', () => {
    component.fields = [mockTextFieldConfig];
    component.ngOnInit();
    const emitSpy = vi.spyOn(component.formSubmit, 'emit');
    component.onSubmit();
    expect(emitSpy).not.toHaveBeenCalled();
  });
  it('should mark all fields as touched when submitting invalid form', () => {
    component.fields = [mockTextFieldConfig, mockEmailFieldConfig];
    component.ngOnInit();
    component.onSubmit();
    expect(component.form.get('username')?.touched).toBe(true);
    expect(component.form.get('email')?.touched).toBe(true);
  });

  it('should return FormControl when calling getFormControl', () => {
    component.fields = [mockTextFieldConfig];
    component.ngOnInit();
    const control = component.getFormControl('username');
    expect(control).toBeDefined();
    expect(control.value).toBe('');
  });
  it('should return error message for invalid field', () => {
    component.fields = [mockTextFieldConfig];
    component.ngOnInit();
    const control = component.form.get('username');
    control?.markAsTouched();
    const errorMessage = component.getErrorMessage('username');
    expect(errorMessage).toBeTruthy();
  });
  it('should return empty string when field has no errors', () => {
    component.fields = [mockTextFieldConfig];
    component.ngOnInit();
    component.form.get('username')?.setValue('testuser');
    const errorMessage = component.getErrorMessage('username');
    expect(errorMessage).toBe('');
  });

  it('should handle multiple field types', () => {
    component.fields = [
      mockTextFieldConfig,
      mockEmailFieldConfig,
      mockPasswordFieldConfig,
      mockOptionalFieldConfig
    ];
    component.ngOnInit();
    expect(component.form.get('username')).toBeDefined();
    expect(component.form.get('email')).toBeDefined();
    expect(component.form.get('password')).toBeDefined();
    expect(component.form.get('bio')).toBeDefined();
  });

  it('should render form in template', () => {
    component.fields = [mockTextFieldConfig];
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    const form = compiled.querySelector('form');
    expect(form).toBeTruthy();
  });

});
