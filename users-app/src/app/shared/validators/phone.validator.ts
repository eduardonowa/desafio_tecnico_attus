import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Aceita (11) 98888-7777, 11988887777, 1133334444, etc. */
export const phoneValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const value = control.value as string | null;
  if (!value) {
    return null;
  }
  const digits = value.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 11) {
    return { phone: true };
  }
  return null;
};
