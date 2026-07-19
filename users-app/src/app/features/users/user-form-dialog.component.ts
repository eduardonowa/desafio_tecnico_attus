import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { PhoneType, User } from './user.model';
import { cpfValidator } from '../../shared/validators/cpf.validator';
import { phoneValidator } from '../../shared/validators/phone.validator';

export interface UserFormDialogData {
  user?: User;
}

@Component({
  selector: 'app-user-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './user-form-dialog.component.html',
  styleUrl: './user-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<UserFormDialogComponent>);
  readonly data = inject<UserFormDialogData>(MAT_DIALOG_DATA);

  readonly phoneTypes: { value: PhoneType; label: string }[] = [
    { value: 'celular', label: 'Celular' },
    { value: 'residencial', label: 'Residencial' },
    { value: 'comercial', label: 'Comercial' },
  ];

  readonly isEdit = !!this.data.user;

  readonly form = this.fb.nonNullable.group({
    name: [this.data.user?.name ?? '', [Validators.required, Validators.minLength(3)]],
    email: [
      this.data.user?.email ?? '',
      [Validators.required, Validators.email],
    ],
    cpf: [
      this.data.user?.cpf ?? '',
      [Validators.required, cpfValidator],
    ],
    phone: [
      this.data.user?.phone ?? '',
      [Validators.required, phoneValidator],
    ],
    phoneType: [
      this.data.user?.phoneType ?? ('celular' as PhoneType),
      Validators.required,
    ],
  });

  fieldError(controlName: keyof typeof this.form.controls): string | null {
    const control = this.form.controls[controlName];
    if (!control.touched || !control.errors) {
      return null;
    }
    if (control.errors['required']) {
      return 'Campo obrigatório';
    }
    if (control.errors['email']) {
      return 'E-mail inválido';
    }
    if (control.errors['minlength']) {
      return 'Informe ao menos 3 caracteres';
    }
    if (control.errors['cpf']) {
      return 'CPF inválido';
    }
    if (control.errors['phone']) {
      return 'Telefone inválido';
    }
    return 'Valor inválido';
  }

  cancel(): void {
    this.dialogRef.close();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue());
  }
}
