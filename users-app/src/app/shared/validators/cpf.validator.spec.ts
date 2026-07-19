import { cpfValidator, isValidCpf } from './cpf.validator';
import { FormControl } from '@angular/forms';

describe('cpfValidator', () => {
  it('aceita CPF válido', () => {
    expect(isValidCpf('52998224725')).toBe(true);
    expect(cpfValidator(new FormControl('52998224725'))).toBeNull();
  });

  it('rejeita CPF inválido', () => {
    expect(isValidCpf('11111111111')).toBe(false);
    expect(cpfValidator(new FormControl('12345678900'))).toEqual({ cpf: true });
  });

  it('ignora vazio (required cuida disso)', () => {
    expect(cpfValidator(new FormControl(''))).toBeNull();
  });
});
