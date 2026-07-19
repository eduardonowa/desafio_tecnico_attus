export type PhoneType = 'celular' | 'residencial' | 'comercial';

export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone: string;
  phoneType: PhoneType;
}

export type UserFormValue = Omit<User, 'id'>;

export interface UsersPage {
  items: User[];
  total: number;
  page: number;
  pageSize: number;
}
