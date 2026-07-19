import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UserFormDialogComponent } from './user-form-dialog.component';

describe('UserFormDialogComponent', () => {
  let fixture: ComponentFixture<UserFormDialogComponent>;
  let component: UserFormDialogComponent;
  const dialogRef = { close: vi.fn() };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserFormDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('mantém salvar desabilitado com formulário inválido', () => {
    expect(component.form.invalid).toBe(true);
  });

  it('valida e salva quando o formulário é válido', () => {
    component.form.setValue({
      name: 'Ana Teste',
      email: 'ana@teste.com',
      cpf: '52998224725',
      phone: '11987654321',
      phoneType: 'celular',
    });
    expect(component.form.valid).toBe(true);
    component.save();
    expect(dialogRef.close).toHaveBeenCalledWith(component.form.getRawValue());
  });

  it('preenche formulário em modo edição', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [UserFormDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialogRef },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            user: {
              id: '1',
              name: 'Ana',
              email: 'ana@email.com',
              cpf: '52998224725',
              phone: '11987654321',
              phoneType: 'celular',
            },
          },
        },
      ],
    }).compileComponents();

    const editFixture = TestBed.createComponent(UserFormDialogComponent);
    editFixture.detectChanges();
    expect(editFixture.componentInstance.isEdit).toBe(true);
    expect(editFixture.componentInstance.form.controls.name.value).toBe('Ana');
  });
});
