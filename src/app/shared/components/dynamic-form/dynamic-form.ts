import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FieldConfig, Fieldtype } from '../../models';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { getFormError } from '../../utils/form-errors.util';

@Component({
  selector: 'app-dynamic-form',
  standalone: false,
  templateUrl: './dynamic-form.html',
  styleUrl: './dynamic-form.scss',
})
export class DynamicForm implements OnInit {
  @Input() fields: FieldConfig[] = [];
  @Input() title: string = '';
  @Input() formValidators: ValidatorFn[] = [];
  @Input() submitButtonText: string = 'Submit';
  @Input() isSubmitting: boolean = false;
  @Input() showSubmitButton: boolean = true;
  @Output() formSubmit = new EventEmitter<any>();

  form!: FormGroup;
  fieldTypes = Fieldtype;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.buildForm();
  }

  buildForm(): void {
    const group: any = {};

    this.fields.forEach((field) => {
      const validators = field.required ? [Validators.required] : [];
      if (field.type == 'email') validators.push(Validators.email);
      if (field.validators) {
        validators.push(...field.validators!);
      }

      let initialValue: any = '';
      if (field.type === Fieldtype.Select && field.options) {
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
      this.formSubmit.emit(this.form.value);
    } else {
      this.form.markAllAsTouched();
    }
  }

  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    return getFormError(control);
  }

  resetForm(): void {
    this.form.reset();
  }
}
