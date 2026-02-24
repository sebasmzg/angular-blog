import { AbstractControl } from '@angular/forms';
import { FormErrors } from '../models/form-errors.enum';

export function getFormError(control: AbstractControl | null): string {
  if (!control || !control.errors) return '';

  if (!control.touched && !control.dirty) return '';

  const errors = control.errors;

  if (errors['serverError']) {
    return errors['serverError'];
  }

  if (errors['required']) return FormErrors.Required;
  if (errors['email']) return FormErrors.Email;
  if (errors['passwordMismatch']) return FormErrors.PasswordMismatch;

  if (errors['minlength']) {
    return FormErrors.Min.replace('{min}', errors['minlength'].requiredLength);
  }
  if (errors['maxlength']) {
    return FormErrors.Max.replace('{max}', errors['maxlength'].requiredLength);
  }

  if (errors['pattern']) return FormErrors.Pattern;

  return 'Invalid input';
}
