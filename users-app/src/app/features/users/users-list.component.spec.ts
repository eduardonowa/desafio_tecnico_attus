import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { UsersListComponent } from './users-list.component';
import { UsersService } from './users.service';
import { User } from './user.model';

const sampleUser: User = {
  id: '1',
  name: 'Ana',
  email: 'ana@email.com',
  cpf: '52998224725',
  phone: '11999999999',
  phoneType: 'celular',
};

describe('UsersListComponent', () => {
  let fixture: ComponentFixture<UsersListComponent>;
  let service: UsersService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersListComponent, NoopAnimationsModule],
      providers: [provideHttpClient()],
    }).compileComponents();

    service = TestBed.inject(UsersService);
    fixture = TestBed.createComponent(UsersListComponent);
  });

  it('carrega usuários no init', async () => {
    const listSpy = vi.spyOn(service, 'list').mockReturnValue(
      of({
        items: [
          {
            id: '1',
            name: 'Ana',
            email: 'ana@email.com',
            cpf: '52998224725',
            phone: '11999999999',
            phoneType: 'celular',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 4,
      })
    );

    fixture.detectChanges();
    await fixture.whenStable();

    expect(listSpy).toHaveBeenCalled();
    expect(fixture.componentInstance.users().length).toBe(1);
    expect(fixture.componentInstance.loading()).toBe(false);
  });

  it('exibe erro quando a listagem falha', async () => {
    vi.spyOn(service, 'list').mockReturnValue(
      throwError(() => new Error('Falha ao carregar usuários'))
    );

    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.error()).toBe('Falha ao carregar usuários');
  });

  it('gera iniciais a partir do nome', () => {
    expect(fixture.componentInstance.initials('Ana Souza')).toBe('AS');
    expect(fixture.componentInstance.initials('Bruno')).toBe('B');
  });

  it('formata telefone e CPF para exibição', () => {
    expect(fixture.componentInstance.formatPhone('11987654321')).toBe(
      '(11) 98765-4321'
    );
    expect(fixture.componentInstance.formatCpf('52998224725')).toBe(
      '529.982.247-25'
    );
    expect(fixture.componentInstance.phoneTypeLabel('celular')).toBe('Celular');
  });

  it('limpa o filtro de busca', () => {
    fixture.componentInstance.filterControl.setValue('Ana');
    fixture.componentInstance.clearFilter();
    expect(fixture.componentInstance.filterControl.value).toBe('');
  });

  it('remove usuário quando a confirmação é aceita', async () => {
    const dialog = fixture.debugElement.injector.get(MatDialog);
    vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () => of(true),
    } as never);
    const removeSpy = vi.spyOn(service, 'remove').mockReturnValue(of(undefined));
    vi.spyOn(service, 'list').mockReturnValue(
      of({ items: [], total: 0, page: 1, pageSize: 4 })
    );

    fixture.componentInstance.confirmRemove(sampleUser);
    await fixture.whenStable();

    expect(removeSpy).toHaveBeenCalledWith('1');
  });

  it('não remove quando a confirmação é recusada', async () => {
    const dialog = fixture.debugElement.injector.get(MatDialog);
    vi.spyOn(dialog, 'open').mockReturnValue({
      afterClosed: () => of(false),
    } as never);
    const removeSpy = vi.spyOn(service, 'remove');

    fixture.componentInstance.confirmRemove(sampleUser);
    await fixture.whenStable();

    expect(removeSpy).not.toHaveBeenCalled();
  });
});
