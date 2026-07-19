import { FormControl } from '@angular/forms';
import { phoneValidator } from './phone.validator';

describe('phoneValidator', () => {
  it('aceita telefone com 10 ou 11 dígitos', () => {
    expect(phoneValidator(new FormControl('1133334444'))).toBeNull();
    expect(phoneValidator(new FormControl('(11) 98888-7777'))).toBeNull();
  });

  it('rejeita telefone curto', () => {
    expect(phoneValidator(new FormControl('123'))).toEqual({ phone: true });
  });

  it('ignora vazio', () => {
    expect(phoneValidator(new FormControl(''))).toBeNull();
  });
});
