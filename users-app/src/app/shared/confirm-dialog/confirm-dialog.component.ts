import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm">
      <div class="confirm-icon" aria-hidden="true">
        <mat-icon>warning_amber</mat-icon>
      </div>
      <h2 mat-dialog-title id="confirm-dialog-title">{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="cancel()">
          {{ data.cancelLabel ?? 'Cancelar' }}
        </button>
        <button mat-flat-button color="warn" type="button" (click)="confirm()">
          {{ data.confirmLabel ?? 'Confirmar' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: `
    .confirm {
      padding-top: 0.5rem;
      min-width: min(100%, 360px);
    }

    .confirm-icon {
      display: grid;
      place-items: center;
      width: 3rem;
      height: 3rem;
      margin: 0.25rem 1.5rem 0;
      border-radius: var(--radius-md);
      background: var(--color-danger-surface);
      color: var(--color-danger);
    }

    mat-dialog-content p {
      margin: 0;
      color: var(--color-ink-muted);
      line-height: 1.45;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent, boolean>);
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirm(): void {
    this.dialogRef.close(true);
  }
}
