import { AbstractControl, ValidationErrors } from '@angular/forms';

export function noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value || '';
  if (value === null || value === undefined || value === '') {
    return { required: true };
  }

  const content = String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();

  return content.length > 0 ? null : { required: true };
}
