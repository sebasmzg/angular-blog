import { ValidatorFn } from "@angular/forms";

export enum Fieldtype {
  Text = 'text',
  Email = 'email',
  Password = 'password',
  Number = 'number',
  Date = 'date',
  Select = 'select',
  Checkbox = 'checkbox',
  Radio = 'radio',
  Textarea = 'textarea',
  Quill = 'quill'
}

export interface Option {
  label: string;
  value: string | number;
  selected?: boolean;
}

export interface FieldConfig {
  name: string;
  label: string;
  type: Fieldtype;
  required: boolean;
  placeholder?: string;
  options?: Option[];
  validators?: ValidatorFn[];
}
