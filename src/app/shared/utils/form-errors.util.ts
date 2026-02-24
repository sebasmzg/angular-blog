import { AbstractControl, FormGroup } from '@angular/forms';
import { FormErrors } from '../models/form-errors.enum';

export function getFormError(control: AbstractControl | null): string {
  if (!control || !control.errors) return '';

  if (!control.touched && !control.dirty) return '';

  const errors = control.errors;

  if (errors['serverError']) {
    const msg = errors['serverError'];
    return msg === true ? 'Error de validación' : String(msg);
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

/**
 * Mapea errores de la API (400 Bad Request) directamente a los controles del formulario.
 * @param errors Objeto de errores del servidor (ej: { email: ['Already exists'] })
 * @param form El FormGroup donde se aplicarán los errores
 */
export function mapServerErrors(errors: any, form: FormGroup): void {
  if (!errors || typeof errors !== 'object') return;

  Object.keys(errors).forEach((key) => {
    const control = form.get(key);
    if (control) {
      const message = Array.isArray(errors[key]) ? errors[key][0] : errors[key];

      control.setErrors({ serverError: message });
      control.markAsTouched();
      control.markAsDirty();
    }
  });
}
