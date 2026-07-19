import { firstValueFrom } from 'rxjs';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService();
  });

  it('lista usuários com paginação', async () => {
    const page = await firstValueFrom(service.list('', 1, 2));
    expect(page.items.length).toBe(2);
    expect(page.total).toBeGreaterThan(2);
    expect(page.page).toBe(1);
  });

  it('filtra por nome', async () => {
    const page = await firstValueFrom(service.list('ana', 1, 10));
    expect(page.items.every((user) => user.name.toLowerCase().includes('ana'))).toBe(
      true
    );
  });

  it('cria e atualiza usuário', async () => {
    const created = await firstValueFrom(
      service.create({
        name: 'Novo User',
        email: 'novo@email.com',
        cpf: '39053344705',
        phone: '11999999999',
        phoneType: 'celular',
      })
    );
    expect(created.id).toBeTruthy();

    const updated = await firstValueFrom(
      service.update(created.id, {
        name: 'Novo User Editado',
        email: 'novo@email.com',
        cpf: '39053344705',
        phone: '11999999999',
        phoneType: 'comercial',
      })
    );
    expect(updated.name).toBe('Novo User Editado');
    expect(updated.phoneType).toBe('comercial');
  });

  it('falha ao atualizar id inexistente', async () => {
    await expect(
      firstValueFrom(
        service.update('missing', {
          name: 'X',
          email: 'x@email.com',
          cpf: '39053344705',
          phone: '11999999999',
          phoneType: 'celular',
        })
      )
    ).rejects.toThrow('Usuário não encontrado');
  });

  it('simula erro de listagem', async () => {
    service.simulateListError();
    await expect(firstValueFrom(service.list())).rejects.toThrow(
      'Falha ao carregar usuários'
    );
  });

  it('remove usuário existente', async () => {
    const before = await firstValueFrom(service.list('', 1, 50));
    await firstValueFrom(service.remove(before.items[0].id));
    const after = await firstValueFrom(service.list('', 1, 50));
    expect(after.total).toBe(before.total - 1);
  });

  it('falha ao remover id inexistente', async () => {
    await expect(firstValueFrom(service.remove('missing'))).rejects.toThrow(
      'Usuário não encontrado'
    );
  });
});
