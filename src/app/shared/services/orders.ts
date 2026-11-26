
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface RestaurantOrder {
  id: number;
  orderType: string;
  tableNumber: number | null;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  packagingCharge: number;
  gstRate: number;
  gstAmount: number;
  total: number;
  paymentMethod: string;
//   status: string;
status: 'Pending' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';
  date: string;
}

interface OrderApiItem {
  id: number;
  menu_item_id: number | null;
  name: string;
  price: number;
  quantity: number;
}

interface OrderApiResponse {
  id: number;
  order_type: string;
  table_number: number | null;
  customer_name: string;
  customer_phone: string;
  items: OrderApiItem[];
  subtotal: number;
  discount: number;
  packaging_charge: number;
  gst_rate: number;
  gst_amount: number;
  total: number;
  payment_method: string;
//   status: string;
status: 'Pending' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';
  date: string;
}

type OrderPayload = Omit<RestaurantOrder, 'id' | 'date'>;

@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  private apiUrl = 'http://127.0.0.1:8000/api/orders/';

  constructor(private http: HttpClient) {}

  private mapResponse(order: OrderApiResponse): RestaurantOrder {
    return {
      id: order.id,
      orderType: order.order_type,
      tableNumber: order.table_number,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      items: order.items.map(item => ({
        id: item.menu_item_id ?? item.id,
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity
      })),
      subtotal: Number(order.subtotal),
      discount: Number(order.discount),
      packagingCharge: Number(order.packaging_charge),
      gstRate: Number(order.gst_rate),
      gstAmount: Number(order.gst_amount),
      total: Number(order.total),
      paymentMethod: order.payment_method,
      status: order.status,
      date: order.date
    };
  }

  private mapPayload(order: OrderPayload) {
    return {
      order_type: order.orderType,
      table_number: order.tableNumber,
      customer_name: order.customerName,
      customer_phone: order.customerPhone,
      subtotal: order.subtotal,
      discount: order.discount,
      packaging_charge: order.packagingCharge,
      gst_rate: order.gstRate,
      gst_amount: order.gstAmount,
      total: order.total,
      payment_method: order.paymentMethod,
      status: order.status,
      items: order.items.map(item => ({
        menu_item_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
    };
  }

  getOrders(): Observable<RestaurantOrder[]> {
    return this.http.get<OrderApiResponse[]>(this.apiUrl).pipe(
      map(orders => orders.map(order => this.mapResponse(order)))
    );
  }

  createOrder(order: OrderPayload): Observable<RestaurantOrder> {
    return this.http.post<OrderApiResponse>(
      this.apiUrl,
      this.mapPayload(order)
    ).pipe(
      map(response => this.mapResponse(response))
    );
  }

  updateOrderStatus(
  orderId: number,
  status: RestaurantOrder['status']
): Observable<RestaurantOrder> {
  return this.http.put<OrderApiResponse>(
    `${this.apiUrl}${orderId}/status`,
    { status }
  ).pipe(
    map(response => this.mapResponse(response))
  );
}

deleteOrder(orderId: number): Observable<any> {
  return this.http.delete(`${this.apiUrl}${orderId}`);
}
}
