
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';

export interface InventoryItem {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minimumStock: number;
}

interface InventoryApiResponse {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minimum_stock: number;
}

type InventoryPayload = Omit<InventoryItem, 'id'>;

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  private apiUrl = 'http://127.0.0.1:8000/api/inventory/';

  private inventorySubject = new BehaviorSubject<InventoryItem[]>([]);
  inventoryItems$ = this.inventorySubject.asObservable();

  constructor(private http: HttpClient) {}

  private mapResponse(item: InventoryApiResponse): InventoryItem {
    return {
      id: item.id,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minimumStock: item.minimum_stock
    };
  }

  private mapPayload(item: InventoryPayload) {
    return {
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minimum_stock: item.minimumStock
    };
  }

  getInventoryItems(): InventoryItem[] {
    return this.inventorySubject.value;
  }

  loadInventory(): Observable<InventoryItem[]> {
    return this.http.get<InventoryApiResponse[]>(this.apiUrl).pipe(
      map(items => items.map(item => this.mapResponse(item))),
      tap(items => this.inventorySubject.next(items))
    );
  }

  addInventoryItem(item: InventoryPayload): Observable<InventoryItem> {
    return this.http.post<InventoryApiResponse>(
      this.apiUrl,
      this.mapPayload(item)
    ).pipe(
      map(response => this.mapResponse(response)),
      tap(newItem => {
        this.inventorySubject.next([
          ...this.inventorySubject.value,
          newItem
        ]);
      })
    );
  }

  updateInventoryItem(
    id: number,
    item: InventoryPayload
  ): Observable<InventoryItem> {
    return this.http.put<InventoryApiResponse>(
      `${this.apiUrl}${id}`,
      this.mapPayload(item)
    ).pipe(
      map(response => this.mapResponse(response)),
      tap(updatedItem => {
        const items = this.inventorySubject.value.map(existing =>
          existing.id === id ? updatedItem : existing
        );

        this.inventorySubject.next(items);
      })
    );
  }

  deleteInventoryItem(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}${id}`).pipe(
      tap(() => {
        this.inventorySubject.next(
          this.inventorySubject.value.filter(item => item.id !== id)
        );
      })
    );
  }
}
