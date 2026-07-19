import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  CartCounterComponent,
  CartItem,
} from './cart-counter.component';

describe('CartCounterComponent', () => {
  let fixture: ComponentFixture<CartCounterComponent>;
  let component: CartCounterComponent;

  const item: CartItem = {
    id: 'p1',
    name: 'Produto',
    price: 10,
    quantity: 2,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartCounterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CartCounterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('calcula total e emite ao adicionar/remover', () => {
    const emissions: number[] = [];
    component.totalChanged.subscribe((value) => emissions.push(value));

    component.addItem(item);
    expect(component.total()).toBe(20);

    component.addItem({ ...item, quantity: 1 });
    expect(component.total()).toBe(30);

    component.removeItem(item.id);
    expect(component.items().length).toBe(0);
    expect(component.total()).toBe(0);
    expect(emissions).toEqual([20, 30, 0]);
  });
});
