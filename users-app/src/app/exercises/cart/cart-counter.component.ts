import {
  ChangeDetectionStrategy,
  Component,
  computed,
  output,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-cart-counter',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="cart">
      <p>Itens: {{ items().length }}</p>
      <p>Total: {{ total() | number: '1.2-2' }}</p>
    </div>
  `,
  styles: `
    .cart {
      display: flex;
      gap: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartCounterComponent {
  readonly items = signal<CartItem[]>([]);

  readonly total = computed(() =>
    this.items().reduce((acc, item) => acc + item.price * item.quantity, 0)
  );

  readonly totalChanged = output<number>();

  addItem(item: CartItem): void {
    this.items.update((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      if (!existing) {
        return [...current, item];
      }
      return current.map((entry) =>
        entry.id === item.id
          ? { ...entry, quantity: entry.quantity + item.quantity }
          : entry
      );
    });
    this.emitTotal();
  }

  removeItem(id: string): void {
    this.items.update((current) => current.filter((item) => item.id !== id));
    this.emitTotal();
  }

  private emitTotal(): void {
    this.totalChanged.emit(this.total());
  }
}
