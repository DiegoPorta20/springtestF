import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';

interface CartLine {
  product: Product;
  quantity: number;
}

/**
 * Catalogo de productos + carrito.
 *
 * Demuestra las 3 tecnicas de reactividad juntas:
 *  - OBSERVABLE: productService.list().subscribe() para cargar el catalogo.
 *  - SIGNALS: products/cart/loading/error como estado local; `cartTotal` es un
 *    `computed` que se recalcula solo cuando cambia el carrito.
 *  - PROMISE: checkout() y quickBuy() usan async/await sobre metodos del
 *    OrderService que devuelven Promise.
 *
 * El formulario de crear producto solo se muestra a un ADMIN (auth.isAdmin()),
 * pero recuerda: la seguridad de verdad la aplica el backend.
 */
@Component({
  selector: 'app-products',
  imports: [ReactiveFormsModule],
  templateUrl: './products.html',
})
export class Products implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly isAdmin = this.auth.isAdmin;

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly message = signal<string | null>(null);

  protected readonly cart = signal<CartLine[]>([]);
  protected readonly cartTotal = computed(() =>
    this.cart().reduce((sum, line) => sum + line.product.price * line.quantity, 0),
  );

  protected readonly createForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.productService.list().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el catalogo');
        this.loading.set(false);
      },
    });
  }

  // ---- Carrito (mutaciones de la signal con set/update) ----

  protected addToCart(product: Product): void {
    this.cart.update((lines) => {
      const existing = lines.find((l) => l.product.id === product.id);
      if (existing) {
        const quantity = Math.min(existing.quantity + 1, product.stock);
        return lines.map((l) => (l.product.id === product.id ? { ...l, quantity } : l));
      }
      return [...lines, { product, quantity: 1 }];
    });
  }

  protected removeFromCart(productId: number): void {
    this.cart.update((lines) => lines.filter((l) => l.product.id !== productId));
  }

  // ---- Pedidos ----

  /** Pedido multi-linea: transaccion en la app (@Transactional en el backend). */
  protected async checkout(): Promise<void> {
    if (this.cart().length === 0) {
      return;
    }
    this.error.set(null);
    this.message.set(null);
    try {
      const items = this.cart().map((l) => ({ productId: l.product.id, quantity: l.quantity }));
      await this.orderService.placeOrder({ items });
      this.cart.set([]);
      this.load(); // el stock cambio: recargamos el catalogo
      this.router.navigate(['/orders']);
    } catch (err: unknown) {
      this.error.set(this.readError(err, 'No se pudo crear el pedido'));
    }
  }

  /** Compra rapida de 1 unidad: transaccion en la base de datos (stored procedure). */
  protected async quickBuy(product: Product): Promise<void> {
    this.error.set(null);
    this.message.set(null);
    try {
      const result = await this.orderService.placeQuickOrder(product.id, 1);
      this.message.set(`Pedido rapido #${result.orderId} creado (via stored procedure).`);
      this.load();
    } catch (err: unknown) {
      this.error.set(this.readError(err, 'No se pudo comprar'));
    }
  }

  // ---- Admin ----

  protected createProduct(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }
    this.productService.create(this.createForm.getRawValue()).subscribe({
      next: () => {
        this.message.set('Producto creado.');
        this.createForm.reset({ name: '', description: '', price: 0, stock: 0 });
        this.load();
      },
      error: (err) => this.error.set(this.readError(err, 'No se pudo crear el producto')),
    });
  }

  private readError(err: unknown, fallback: string): string {
    const e = err as { error?: { message?: string } };
    return e?.error?.message ?? fallback;
  }
}
