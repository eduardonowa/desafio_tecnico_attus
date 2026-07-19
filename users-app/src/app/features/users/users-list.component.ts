import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { PhoneType, User, UserFormValue } from './user.model';
import { UsersService } from './users.service';
import { UserFormDialogComponent } from './user-form-dialog.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatSnackBarModule,
    MatDialogModule,
    MatTooltipModule,
  ],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersListComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly filterControl = new FormControl('', { nonNullable: true });
  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly total = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(4);

  ngOnInit(): void {
    this.filterControl.valueChanges
      .pipe(
        startWith(this.filterControl.value),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((name) => {
          this.pageIndex.set(0);
          return this.fetchUsers(name, 0, this.pageSize());
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.fetchUsers(this.filterControl.value, event.pageIndex, event.pageSize)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  openCreate(): void {
    this.openDialog();
  }

  openEdit(user: User): void {
    this.openDialog(user);
  }

  clearFilter(): void {
    this.filterControl.setValue('');
  }

  formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 11) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    }
    if (digits.length === 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return phone;
  }

  formatCpf(cpf: string): string {
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) {
      return cpf;
    }
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }

  phoneTypeLabel(type: PhoneType): string {
    const labels: Record<PhoneType, string> = {
      celular: 'Celular',
      residencial: 'Residencial',
      comercial: 'Comercial',
    };
    return labels[type];
  }

  confirmRemove(user: User): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      ariaLabelledBy: 'confirm-dialog-title',
      data: {
        title: 'Remover usuário',
        message: `Deseja realmente remover ${user.name}? Esta ação não pode ser desfeita.`,
        confirmLabel: 'Remover',
      },
    });

    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed: boolean | undefined) => {
        if (confirmed) {
          this.remove(user);
        }
      });
  }

  private remove(user: User): void {
    this.usersService
      .remove(user.id)
      .pipe(
        catchError(() => {
          this.snackBar.open('Não foi possível remover o usuário.', 'Fechar', {
            duration: 3500,
          });
          return of('error' as const);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        if (result === 'error') {
          return;
        }
        this.snackBar.open('Usuário removido.', 'Fechar', { duration: 2500 });
        this.goToPageAfterRemoval();
        this.reload();
      });
  }

  /** Se removemos o último item de uma página não inicial, recua uma página. */
  private goToPageAfterRemoval(): void {
    const isLastItemOnPage = this.users().length === 1;
    if (isLastItemOnPage && this.pageIndex() > 0) {
      this.pageIndex.set(this.pageIndex() - 1);
    }
  }

  initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  private openDialog(user?: User): void {
    const ref = this.dialog.open(UserFormDialogComponent, {
      width: '480px',
      data: { user },
      disableClose: true,
      ariaLabelledBy: 'user-form-title',
    });

    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: UserFormValue | undefined) => {
        if (!value) {
          return;
        }
        const request$ = user
          ? this.usersService.update(user.id, value)
          : this.usersService.create(value);

        request$
          .pipe(
            catchError(() => {
              this.snackBar.open('Não foi possível salvar o usuário.', 'Fechar', {
                duration: 3500,
              });
              return of(null);
            }),
            takeUntilDestroyed(this.destroyRef)
          )
          .subscribe((saved) => {
            if (!saved) {
              return;
            }
            this.snackBar.open(
              user ? 'Usuário atualizado.' : 'Usuário criado.',
              'Fechar',
              { duration: 2500 }
            );
            this.reload();
          });
      });
  }

  private reload(): void {
    this.fetchUsers(
      this.filterControl.value,
      this.pageIndex(),
      this.pageSize()
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  private fetchUsers(name: string, pageIndex: number, pageSize: number) {
    this.loading.set(true);
    this.error.set(null);

    return this.usersService.list(name, pageIndex + 1, pageSize).pipe(
      tap((page) => {
        this.users.set(page.items);
        this.total.set(page.total);
      }),
      catchError((err: Error) => {
        this.users.set([]);
        this.total.set(0);
        this.error.set(err.message || 'Erro ao carregar usuários');
        return of(null);
      }),
      finalize(() => this.loading.set(false))
    );
  }
}
