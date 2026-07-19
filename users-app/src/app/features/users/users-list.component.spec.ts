import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { UsersListComponent } from './users-list.component';
import { UsersService } from './users.service';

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
});
