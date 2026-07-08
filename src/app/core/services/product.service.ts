import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { CreateProductRequest, Product } from '../models/product.model';

/**
 * Servicio de productos. Expone OBSERVABLES puros: cada metodo devuelve el
 * stream de HttpClient y el componente decide como consumirlo (subscribe,
 * async pipe, toSignal, o convertirlo a Promise). Mantener el servicio "tonto"
 * (solo HTTP) lo hace reutilizable.
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  list(): Observable<Product[]> {
    return this.http.get<Product[]>(`${API_BASE_URL}/products`);
  }

  create(request: CreateProductRequest): Observable<Product> {
    return this.http.post<Product>(`${API_BASE_URL}/products`, request);
  }
}
