import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  const dialogRef = { close: vi.fn() };

  beforeEach(async () => {
    dialogRef.close.mockClear();
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialogRef },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { title: 'Remover', message: 'Confirmar?' },
        },
      ],
    }).compileComponents();
  });

  it('fecha com true ao confirmar', () => {
    const component = TestBed.createComponent(ConfirmDialogComponent).componentInstance;
    component.confirm();
    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });

  it('fecha com false ao cancelar', () => {
    const component = TestBed.createComponent(ConfirmDialogComponent).componentInstance;
    component.cancel();
    expect(dialogRef.close).toHaveBeenCalledWith(false);
  });
});
