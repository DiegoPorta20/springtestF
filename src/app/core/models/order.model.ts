export interface OrderItem {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  status: string;
  createdAt: string;
  total: number;
  items: OrderItem[];
}

/** Cuerpo para crear un pedido de varias lineas (POST /api/orders). */
export interface PlaceOrderRequest {
  items: { productId: number; quantity: number }[];
}
