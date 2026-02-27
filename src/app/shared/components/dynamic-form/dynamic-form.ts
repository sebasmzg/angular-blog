import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { FieldConfig, Fieldtype } from '../../models';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { getFormError } from '../../utils/form-errors.util';
import { noWhitespaceValidator } from '../../validators/no-white-spaces.validators';

@Component({
  selector: 'app-dynamic-form',
  standalone: false,
  templateUrl: './dynamic-form.html',
  styleUrl: './dynamic-form.scss',
})
export class DynamicForm implements OnInit, OnChanges {
  @Input() fields: FieldConfig[] = [];
  @Input() title = '';
  @Input() formValidators: ValidatorFn[] = [];
  @Input() submitButtonText = 'Submit';
  @Input() isSubmitting = false;
  @Input() showSubmitButton = true;
  @Input() initialData: any = null;

  @Output() formSubmit = new EventEmitter<any>();

  passwordVisible: Record<string, boolean> = {};

  form!: FormGroup;
  fieldTypes = Fieldtype;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData && this.form) {
      this.form.patchValue(this.initialData);
    }
  }

  buildForm(): void {
    const group: any = {};

    this.fields.forEach((field) => {
      const validators = field.required ? [Validators.required] : [];

      if (field.required) {
        validators.push(noWhitespaceValidator);
      }

      if (field.type == Fieldtype.Email) validators.push(Validators.email);

      if (field.validators) {
        validators.push(...field.validators!);
      }

      let initialValue: any = '';

      if (this.initialData && this.initialData[field.name] !== undefined) {
        initialValue = this.initialData[field.name];
      } else if (field.options) {
        const selectedOption = field.options.find((option) => option.selected);
        if (selectedOption) {
          initialValue = selectedOption.value;
        }
      }

      group[field.name] = new FormControl(initialValue, validators);
    });

    this.form = this.fb.group(group, { validators: this.formValidators });
  }

  getFormControl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  onSubmit(): void {
    if (this.form.valid) {
      const cleanValue = { ...this.form.value };
      Object.keys(cleanValue).forEach((key) => {
        if (typeof cleanValue[key] === 'string') {
          cleanValue[key] = cleanValue[key].trim();
        }
      });
      this.formSubmit.emit(cleanValue);
    } else {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
      this.isSubmitting = false;
    }
  }

  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    return getFormError(control);
  }

  getFormGroupError(): string {
    if (!this.form || !this.form.errors) return '';
    return getFormError(this.form);
  }

  /**
   *Allows setting external errors on form controls, such as those returned from an API after submission.
   * @param errorMap Example input: { email: 'Email already in use', password: 'Password is too weak' }
   */
  setExternalErrors(errorMap: Record<string, string>): void {
    Object.keys(errorMap).forEach((fieldName) => {
      const control = this.form.get(fieldName);
      if (control) {
        control.setErrors({ serverError: errorMap[fieldName] });
        control.markAsTouched();
      }
    });
  }

  resetForm(): void {
    this.form.reset();
  }

  togglePasswordVisibility(fieldName: string, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.passwordVisible[fieldName] = !this.passwordVisible[fieldName];
  }

  getPasswordType(fieldName: string): string {
    return this.passwordVisible[fieldName] ? 'text' : 'password';
  }
}
