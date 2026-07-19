import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { User, UserFormValue, UsersPage } from './user.model';

/** CPFs válidos (dígitos verificadores corretos) para dados de demonstração. */
const INITIAL_USERS: User[] = [
  {
    id: '1',
    name: 'Ana Souza',
    email: 'ana.souza@email.com',
    cpf: '39053344705',
    phone: '11987654321',
    phoneType: 'celular',
  },
  {
    id: '2',
    name: 'Bruno Lima',
    email: 'bruno.lima@email.com',
    cpf: '52998224725',
    phone: '1133334444',
    phoneType: 'residencial',
  },
  {
    id: '3',
    name: 'Carla Mendes',
    email: 'carla.mendes@email.com',
    cpf: '11144477735',
    phone: '21999887766',
    phoneType: 'celular',
  },
  {
    id: '4',
    name: 'Diego Alves',
    email: 'diego.alves@email.com',
    cpf: '15350946056',
    phone: '3132221111',
    phoneType: 'comercial',
  },
  {
    id: '5',
    name: 'Eduarda Rocha',
    email: 'eduarda.rocha@email.com',
    cpf: '88621577976',
    phone: '85988776655',
    phoneType: 'celular',
  },
  {
    id: '6',
    name: 'Felipe Costa',
    email: 'felipe.costa@email.com',
    cpf: '07515541032',
    phone: '41977665544',
    phoneType: 'comercial',
  },
];

@Injectable({ providedIn: 'root' })
export class UsersService {
  private users: User[] = structuredClone(INITIAL_USERS);
  private failNextList = false;

  simulateListError(): void {
    this.failNextList = true;
  }

  list(nameFilter = '', page = 1, pageSize = 4): Observable<UsersPage> {
    if (this.failNextList) {
      this.failNextList = false;
      return timer(400).pipe(
        switchMap(() => throwError(() => new Error('Falha ao carregar usuários')))
      );
    }

    const normalized = nameFilter.trim().toLowerCase();
    const filtered = this.users.filter((user) =>
      user.name.toLowerCase().includes(normalized)
    );
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return of({
      items,
      total: filtered.length,
      page,
      pageSize,
    }).pipe(delay(450));
  }

  create(payload: UserFormValue): Observable<User> {
    const created: User = {
      ...payload,
      id: crypto.randomUUID(),
    };
    this.users = [created, ...this.users];
    return of(created).pipe(delay(350));
  }

  update(id: string, payload: UserFormValue): Observable<User> {
    const index = this.users.findIndex((user) => user.id === id);
    if (index < 0) {
      return throwError(() => new Error('Usuário não encontrado'));
    }
    const updated: User = { ...payload, id };
    this.users = [
      ...this.users.slice(0, index),
      updated,
      ...this.users.slice(index + 1),
    ];
    return of(updated).pipe(delay(350));
  }

  remove(id: string): Observable<void> {
    const exists = this.users.some((user) => user.id === id);
    if (!exists) {
      return throwError(() => new Error('Usuário não encontrado'));
    }
    this.users = this.users.filter((user) => user.id !== id);
    return of(undefined).pipe(delay(300));
  }
}
