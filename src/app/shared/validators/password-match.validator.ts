import { AbstractControl, ValidatorFn } from "@angular/forms";
import { ValidationError } from "@angular/forms/signals";

export function passwordMatchValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationError | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if(!password || !confirmPassword) {
      return null;
    }

    if(password.value !== confirmPassword.value){
      confirmPassword.setErrors({passwordMismatch: true});
    } else {
      const errors = confirmPassword.errors;
      if(errors) {
        delete errors['passwordMismatch'];
        confirmPassword.setErrors(Object.keys(errors).length ? errors : null);
      }
    }
    return null;
  }
}
