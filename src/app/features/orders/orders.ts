import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.model';

/**
 * Historial de pedidos del usuario autenticado. Esta ruta esta protegida por el
 * authGuard; sin token el backend responderia 401 y el interceptor redirigiria
 * al login.
 *
 * Carga los pedidos con un OBSERVABLE y los vuelca en una SIGNAL para la vista.
 */
@Component({
  selector: 'app-orders',
  imports: [RouterLink, DatePipe],
  templateUrl: './orders.html',
})
export class Orders implements OnInit {
  private readonly orderService = inject(OrderService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.orderService.myOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los pedidos');
        this.loading.set(false);
      },
    });
  }
}
