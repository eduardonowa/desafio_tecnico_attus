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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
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
import { User, UserFormValue } from './user.model';
import { UsersService } from './users.service';
import { UserFormDialogComponent } from './user-form-dialog.component';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatSnackBarModule,
    MatDialogModule,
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

  private openDialog(user?: User): void {
    const ref = this.dialog.open(UserFormDialogComponent, {
      width: '480px',
      data: { user },
      disableClose: true,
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
