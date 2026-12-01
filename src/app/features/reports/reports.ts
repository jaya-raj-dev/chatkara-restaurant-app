// import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
// import { FormsModule } from '@angular/forms';
// import { DatePipe, CurrencyPipe } from '@angular/common';
// import { OrdersService, RestaurantOrder } from '../../shared/services/orders';

// type ReportPeriod = 'today' | 'week' | 'month' | 'year' | 'custom';

// interface ItemSummary {
//   name: string;
//   quantity: number;
//   revenue: number;
// }

// interface PaymentSummary {
//   method: string;
//   amount: number;
//   count: number;
// }

// interface DailySummary {
//   date: string;
//   orders: number;
//   sales: number;
// }

// @Component({
//   selector: 'app-reports',
//   standalone: true,
//   imports: [FormsModule, DatePipe, CurrencyPipe],
//   templateUrl: './reports.html',
//   styleUrl: './reports.css'
// })
// export class Reports implements OnInit {
//   allOrders: RestaurantOrder[] = [];
//   loading = true;
//   errorMessage = '';

// //   selectedPeriod: ReportPeriod = 'month';
// selectedPeriod: ReportPeriod = 'year';
//   startDate = '';
//   endDate = '';

//   filteredOrders: RestaurantOrder[] = [];

//   totalSales = 0;
//   totalOrders = 0;
//   averageOrderValue = 0;

//   itemSummaries: ItemSummary[] = [];
//   paymentSummaries: PaymentSummary[] = [];
//   dailySummaries: DailySummary[] = [];

//   constructor(
//     private ordersService: OrdersService,
//     private cdr: ChangeDetectorRef
//   ) {}

//   ngOnInit(): void {
//     this.ordersService.getOrders().subscribe({
//       next: (orders) => {
//         this.allOrders = orders;
//         console.log('All orders from database:', orders);
// console.log('First order date:', orders[0]?.date);
//         this.setDefaultDates();
// //         this.selectedPeriod = 'year';
// // this.onPeriodChange();
//         this.applyFilter();
//         this.loading = false;
//         this.cdr.markForCheck();
//       },
//       error: (error) => {
//         console.error('Failed to load report orders:', error);
//         this.errorMessage = 'Unable to load report data. Please check your backend connection.';
//         this.loading = false;
//         this.cdr.markForCheck();
//       }
//     });
//   }

//   setDefaultDates(): void {
//     const today = new Date();
//     const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

//     this.startDate = this.formatDate(firstDay);
//     this.endDate = this.formatDate(today);
//   }

//   private formatDate(date: Date): string {
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, '0');
//     const day = String(date.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   }

//   onPeriodChange(): void {
//     const today = new Date();
//     let start = new Date(today);

//     switch (this.selectedPeriod) {
//       case 'today':
//         break;

//       case 'week': {
//         const day = today.getDay();
//         const difference = day === 0 ? 6 : day - 1;
//         start.setDate(today.getDate() - difference);
//         break;
//       }

//       case 'month':
//         start = new Date(today.getFullYear(), today.getMonth(), 1);
//         break;

//       case 'year':
//         start = new Date(today.getFullYear(), 0, 1);
//         break;

//       case 'custom':
//         return;
//     }

//     this.startDate = this.formatDate(start);
//     this.endDate = this.formatDate(today);
//     this.applyFilter();
//   }

//   applyFilter(): void {
//   if (!this.startDate || !this.endDate) {
//     this.errorMessage = 'Please select both From and To dates.';
//     return;
//   }

//   const start = new Date(`${this.startDate}T00:00:00`);
//   const end = new Date(`${this.endDate}T23:59:59.999`);

//   if (start > end) {
//     this.errorMessage = 'Start date cannot be after end date.';
//     this.cdr.markForCheck();
//     return;
//   }

//   this.errorMessage = '';

//   this.filteredOrders = this.allOrders.filter(order => {
//     // Handle both ISO dates and database date strings.
//     const orderDate = new Date(order.date);

//     if (isNaN(orderDate.getTime())) {
//       console.warn('Invalid order date:', order.date);
//       return false;
//     }

//     return (
//       order.status !== 'Cancelled' &&
//       orderDate.getTime() >= start.getTime() &&
//       orderDate.getTime() <= end.getTime()
//     );
//   });

//   this.calculateSummary();
//   this.cdr.markForCheck();

//   console.log('Selected range:', this.startDate, this.endDate);
//   console.log('Filtered orders:', this.filteredOrders);
// }

// //   applyFilter(): void {
 
// //     if (!this.startDate || !this.endDate) {
// //       return;
// //     }

// //     const start = new Date(`${this.startDate}T00:00:00`);
// //     const end = new Date(`${this.endDate}T23:59:59.999`);

// //     if (start > end) {
// //       this.errorMessage = 'Start date cannot be after end date.';
// //       return;
// //     }

// //     this.errorMessage = '';

// //     // Exclude cancelled orders from sales reports.
// //     this.filteredOrders = this.allOrders.filter(order => {
// //       const orderDate = new Date(order.date);

// //       return order.status !== 'Cancelled' &&
// //         !isNaN(orderDate.getTime()) &&
// //         orderDate >= start &&
// //         orderDate <= end;
// //     });

// //     this.calculateSummary();
// //   }

//   private calculateSummary(): void {
//     this.totalOrders = this.filteredOrders.length;
     
//     this.totalSales = this.filteredOrders.reduce(
//       (sum, order) => sum + Number(order.total || 0),
//       0
//     );

//     this.averageOrderValue = this.totalOrders
//       ? this.totalSales / this.totalOrders
//       : 0;

//     this.calculateTopItems();
//     this.calculatePaymentSummary();
//     this.calculateDailySummary();
//   }

//   private calculateTopItems(): void {
//     const items = new Map<string, ItemSummary>();

//     this.filteredOrders.forEach(order => {
//       order.items.forEach(item => {
//         const existing = items.get(item.name);

//         if (existing) {
//           existing.quantity += Number(item.quantity || 0);
//           existing.revenue += Number(item.price || 0) * Number(item.quantity || 0);
//         } else {
//           items.set(item.name, {
//             name: item.name,
//             quantity: Number(item.quantity || 0),
//             revenue: Number(item.price || 0) * Number(item.quantity || 0)
//           });
//         }
//       });
//     });

//     this.itemSummaries = Array.from(items.values())
//       .sort((a, b) => b.quantity - a.quantity);
//   }

//   private calculatePaymentSummary(): void {
//     const payments = new Map<string, PaymentSummary>();

//     this.filteredOrders.forEach(order => {
//       const method = order.paymentMethod || 'Unknown';
//       const existing = payments.get(method);

//       if (existing) {
//         existing.amount += Number(order.total || 0);
//         existing.count++;
//       } else {
//         payments.set(method, {
//           method,
//           amount: Number(order.total || 0),
//           count: 1
//         });
//       }
//     });

//     this.paymentSummaries = Array.from(payments.values())
//       .sort((a, b) => b.amount - a.amount);
//   }

//   private calculateDailySummary(): void {
//     const daily = new Map<string, DailySummary>();

//     this.filteredOrders.forEach(order => {
//       const date = this.formatDate(new Date(order.date));
//       const existing = daily.get(date);

//       if (existing) {
//         existing.orders++;
//         existing.sales += Number(order.total || 0);
//       } else {
//         daily.set(date, {
//           date,
//           orders: 1,
//           sales: Number(order.total || 0)
//         });
//       }
//     });

//     this.dailySummaries = Array.from(daily.values())
//       .sort((a, b) => b.date.localeCompare(a.date));
//   }

//   get hasOrders(): boolean {
//     return this.filteredOrders.length > 0;
//   }

//   printReport(): void {
//     window.print();
//   }
// }


import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { OrdersService, RestaurantOrder } from '../../shared/services/orders';

type ReportPeriod = 'today' | 'week' | 'month' | 'year' | 'custom';

interface ItemSummary {
  name: string;
  quantity: number;
  revenue: number;
}

interface PaymentSummary {
  method: string;
  amount: number;
  count: number;
}

interface DailySummary {
  date: string;
  orders: number;
  sales: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule, DatePipe, CurrencyPipe],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {

  allOrders: RestaurantOrder[] = [];
  loading = true;
  errorMessage = '';

  selectedPeriod: ReportPeriod = 'year';

  startDate = '';
  endDate = '';

  filteredOrders: RestaurantOrder[] = [];

  totalSales = 0;
  totalOrders = 0;
  averageOrderValue = 0;

  itemSummaries: ItemSummary[] = [];
  paymentSummaries: PaymentSummary[] = [];
  dailySummaries: DailySummary[] = [];

  constructor(
    private ordersService: OrdersService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.ordersService.getOrders().subscribe({
      next: (orders) => {
        this.allOrders = orders;

        this.setDefaultDates();
        this.applyFilter();

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to load report orders:', error);

        this.errorMessage =
          'Unable to load report data. Please check your backend connection.';

        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  setDefaultDates(): void {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    this.startDate = this.formatDate(firstDay);
    this.endDate = this.formatDate(today);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  onPeriodChange(): void {
    const today = new Date();
    let start = new Date(today);

    switch (this.selectedPeriod) {
      case 'today':
        break;

      case 'week': {
        const day = today.getDay();
        const difference = day === 0 ? 6 : day - 1;

        start.setDate(today.getDate() - difference);
        break;
      }

      case 'month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        break;

      case 'year':
        start = new Date(today.getFullYear(), 0, 1);
        break;

      case 'custom':
        return;
    }

    this.startDate = this.formatDate(start);
    this.endDate = this.formatDate(today);

    this.applyFilter();
  }

  applyFilter(): void {
    if (!this.startDate || !this.endDate) {
      this.errorMessage = 'Please select both From and To dates.';
      return;
    }

    const start = new Date(`${this.startDate}T00:00:00`);
    const end = new Date(`${this.endDate}T23:59:59.999`);

    if (start > end) {
      this.errorMessage = 'Start date cannot be after end date.';
      this.cdr.markForCheck();
      return;
    }

    this.errorMessage = '';

    this.filteredOrders = this.allOrders.filter(order => {
      const orderDate = new Date(order.date);

      if (isNaN(orderDate.getTime())) {
        console.warn('Invalid order date:', order.date);
        return false;
      }

      return (
        order.status !== 'Cancelled' &&
        orderDate.getTime() >= start.getTime() &&
        orderDate.getTime() <= end.getTime()
      );
    });

    this.calculateSummary();
    this.cdr.markForCheck();

    console.log('Selected range:', this.startDate, this.endDate);
    console.log('Filtered orders:', this.filteredOrders);
  }

  private calculateSummary(): void {
    this.totalOrders = this.filteredOrders.length;

    this.totalSales = this.filteredOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    this.averageOrderValue = this.totalOrders
      ? this.totalSales / this.totalOrders
      : 0;

    this.calculateTopItems();
    this.calculatePaymentSummary();
    this.calculateDailySummary();
  }

  private calculateTopItems(): void {
    const items = new Map<string, ItemSummary>();

    this.filteredOrders.forEach(order => {
      order.items.forEach(item => {
        const existing = items.get(item.name);

        if (existing) {
          existing.quantity += Number(item.quantity || 0);
          existing.revenue +=
            Number(item.price || 0) * Number(item.quantity || 0);
        } else {
          items.set(item.name, {
            name: item.name,
            quantity: Number(item.quantity || 0),
            revenue:
              Number(item.price || 0) * Number(item.quantity || 0)
          });
        }
      });
    });

    this.itemSummaries = Array.from(items.values())
      .sort((a, b) => b.quantity - a.quantity);
  }

  private calculatePaymentSummary(): void {
    const payments = new Map<string, PaymentSummary>();

    this.filteredOrders.forEach(order => {
      const method = order.paymentMethod || 'Unknown';
      const existing = payments.get(method);

      if (existing) {
        existing.amount += Number(order.total || 0);
        existing.count++;
      } else {
        payments.set(method, {
          method,
          amount: Number(order.total || 0),
          count: 1
        });
      }
    });

    this.paymentSummaries = Array.from(payments.values())
      .sort((a, b) => b.amount - a.amount);
  }

  private calculateDailySummary(): void {
    const daily = new Map<string, DailySummary>();

    // Create an entry for every date in the selected range.
    const start = new Date(`${this.startDate}T00:00:00`);
    const end = new Date(`${this.endDate}T00:00:00`);

    const currentDate = new Date(start);

    while (currentDate <= end) {
      const date = this.formatDate(currentDate);

      daily.set(date, {
        date,
        orders: 0,
        sales: 0
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Add actual sales to their corresponding dates.
    this.filteredOrders.forEach(order => {
      const date = this.formatDate(new Date(order.date));
      const existing = daily.get(date);

      if (existing) {
        existing.orders++;
        existing.sales += Number(order.total || 0);
      }
    });

    this.dailySummaries = Array.from(daily.values())
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  // Daily Sales Chart: calculate bar height.
  getDailyBarHeight(sales: number): number {
    const maxSales = Math.max(
      ...this.dailySummaries.map(day => day.sales),
      0
    );

    if (maxSales === 0) {
      return 0;
    }

    return sales > 0
      ? Math.max((sales / maxSales) * 100, 2)
      : 0;
  }

  // Payment Method Chart: calculate bar width.
  getPaymentBarWidth(amount: number): number {
    const maxAmount = Math.max(
      ...this.paymentSummaries.map(payment => payment.amount),
      0
    );

    if (maxAmount === 0) {
      return 0;
    }

    return (amount / maxAmount) * 100;
  }

  get hasOrders(): boolean {
    return this.filteredOrders.length > 0;
  }

  printReport(): void {
    window.print();
  }
}




