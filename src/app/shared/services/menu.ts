// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root',
// })
// export class Menu {
  
// }



// import { Injectable } from '@angular/core';
// import { BehaviorSubject } from 'rxjs';

// export interface MenuItem {
//   id: number;
//   name: string;
//   category: string;
//   price: number;
//   description: string;
//   available: boolean;
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class MenuService {

//   private menuItemsSubject = new BehaviorSubject<MenuItem[]>([]);

//   menuItems$ = this.menuItemsSubject.asObservable();

//   getMenuItems(): MenuItem[] {
//     return this.menuItemsSubject.value;
//   }

//   setMenuItems(items: MenuItem[]): void {
//     this.menuItemsSubject.next([...items]);
//   }

//   addMenuItem(item: MenuItem): void {
//     this.menuItemsSubject.next([
//       ...this.menuItemsSubject.value,
//       item
//     ]);
//   }

//   updateMenuItem(updatedItem: MenuItem): void {
//     const updatedItems = this.menuItemsSubject.value.map(item =>
//       item.id === updatedItem.id ? updatedItem : item
//     );

//     this.menuItemsSubject.next(updatedItems);
//   }

//   deleteMenuItem(id: number): void {
//     const updatedItems = this.menuItemsSubject.value.filter(
//       item => item.id !== id
//     );

//     this.menuItemsSubject.next(updatedItems);
//   }
// }

// import { Injectable } from '@angular/core';
// import { BehaviorSubject } from 'rxjs';

// export interface MenuItem {
//   id: number;
//   name: string;
//   category: string;
//   price: number;
//   description: string;
//   available: boolean;
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class MenuService {

//   private menuItemsSubject = new BehaviorSubject<MenuItem[]>([]);

//   menuItems$ = this.menuItemsSubject.asObservable();

//   getMenuItems(): MenuItem[] {
//     return this.menuItemsSubject.value;
//   }

//   setMenuItems(items: MenuItem[]): void {
//     this.menuItemsSubject.next([...items]);
//   }
// }


import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  available: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  private apiUrl = 'http://127.0.0.1:8000/api/menu/';

  private menuItemsSubject = new BehaviorSubject<MenuItem[]>([]);
  menuItems$ = this.menuItemsSubject.asObservable();

  constructor(private http: HttpClient) {}

  getMenuItems(): MenuItem[] {
    return this.menuItemsSubject.value;
  }


  setMenuItems(items: MenuItem[]): void {
    this.menuItemsSubject.next([...items]);
  }

  loadMenuItems(): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(this.apiUrl).pipe(
      tap(items => this.menuItemsSubject.next(items))
    );
  }

  addMenuItem(item: Omit<MenuItem, 'id'>): Observable<MenuItem> {
    return this.http.post<MenuItem>(this.apiUrl, item).pipe(
      tap(newItem => {
        this.menuItemsSubject.next([
          ...this.menuItemsSubject.value,
          newItem
        ]);
      })
    );
  }

  updateMenuItem(id: number, item: Omit<MenuItem, 'id'>): Observable<MenuItem> {
    return this.http.put<MenuItem>(`${this.apiUrl}${id}`, item).pipe(
      tap(updatedItem => {
        const items = this.menuItemsSubject.value.map(existing =>
          existing.id === id ? updatedItem : existing
        );
        this.menuItemsSubject.next(items);
      })
    );
  }

  deleteMenuItem(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}${id}`).pipe(
      tap(() => {
        this.menuItemsSubject.next(
          this.menuItemsSubject.value.filter(item => item.id !== id)
        );
      })
    );
  }
}
