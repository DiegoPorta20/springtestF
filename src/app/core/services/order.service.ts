import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { Order, PlaceOrderRequest } from '../models/order.model';

/**
 * Servicio de pedidos. Muestra las DOS formas de consumir un endpoint:
 *
 *  - myOrders(): devuelve un OBSERVABLE (ideal para datos que la vista "escucha").
 *  - placeOrder(): devuelve una PROMISE. Internamente usa firstValueFrom() para
 *    convertir el Observable de una sola emision en una Promise, comoda para
 *    usar con async/await en acciones puntuales (un click de "Comprar").
 *
 * Regla practica: Observable para flujos/streams; Promise para una accion
 * unica que esperas una sola vez.
 */
@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  myOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${API_BASE_URL}/orders`);
  }

  /** Pedido multi-linea (transaccion en el backend con @Transactional). */
  placeOrder(request: PlaceOrderRequest): Promise<Order> {
    return firstValueFrom(this.http.post<Order>(`${API_BASE_URL}/orders`, request));
  }

  /** Pedido rapido de 1 producto (transaccion via stored procedure). */
  placeQuickOrder(productId: number, quantity: number): Promise<{ orderId: number }> {
    return firstValueFrom(
      this.http.post<{ orderId: number }>(`${API_BASE_URL}/orders/quick`, { productId, quantity }),
    );
  }
}
