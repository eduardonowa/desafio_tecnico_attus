import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function hasAllSameDigits(cpf: string): boolean {
  return /^(\d)\1{10}$/.test(cpf);
}

function calcCheckDigit(cpf: string, factor: number): number {
  let sum = 0;
  for (let i = 0; i < factor - 1; i++) {
    sum += Number(cpf[i]) * (factor - i);
  }
  const remainder = (sum * 10) % 11;
  return remainder === 10 ? 0 : remainder;
}

export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || hasAllSameDigits(cpf)) {
    return false;
  }
  const digit1 = calcCheckDigit(cpf, 10);
  const digit2 = calcCheckDigit(cpf, 11);
  return digit1 === Number(cpf[9]) && digit2 === Number(cpf[10]);
}

export const cpfValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const value = control.value as string | null;
  if (!value) {
    return null;
  }
  return isValidCpf(value) ? null : { cpf: true };
};
