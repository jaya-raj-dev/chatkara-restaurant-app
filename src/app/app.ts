import { Component, ChangeDetectorRef, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';

import { Menu } from './features/menu/menu';
import { Inventory } from './features/inventory/inventory';
import { Orders } from './features/orders/orders';
import { Settings } from './features/settings/settings';

import { OrdersService, RestaurantOrder } from './shared/services/orders';
import { MenuService } from './shared/services/menu';
import { InventoryService } from './shared/services/inventory';
import { Reports } from './features/reports/reports';

@Component({
  selector: 'app-root',
  imports: [Menu, Inventory, Orders, Settings,Reports],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {

  restaurantName = 'CHATKARA';

  showMenu = false;
  showInventory = false;
  showOrders = false;
  showSettings = false;
  showReports = false;

  private subscriptions = new Subscription();

  stats = [
    { title: "Today's Sales", value: '₹0', icon: '₹', change: 'Today', color: 'orange' },
    { title: 'Total Orders', value: '0', icon: '🛒', change: 'All orders', color: 'blue' },
    { title: 'Menu Items', value: '0', icon: '🍽️', change: 'Total items', color: 'green' },
    { title: 'Low Stock Items', value: '0', icon: '📦', change: 'Needs attention', color: 'red' }
  ];

  recentOrders: {
    id: string;
    customer: string;
    type: string;
    amount: string;
    status: string;
  }[] = [];

  lowStockItems: {
    name: string;
    quantity: string;
    minimum: string;
  }[] = [];

  constructor(
    private ordersService: OrdersService,
    private menuService: MenuService,
    private inventoryService: InventoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Load orders
    this.subscriptions.add(
      this.ordersService.getOrders().subscribe({
        next: (orders: RestaurantOrder[]) => {
          const today = new Date().toDateString();

          const todaysOrders = orders.filter(order =>
            new Date(order.date).toDateString() === today &&
            order.status !== 'Cancelled'
          );

          const todaySales = todaysOrders.reduce(
            (total, order) => total + Number(order.total), 0
          );

          this.stats[0].value = `₹${todaySales.toFixed(2)}`;
          this.stats[1].value = String(orders.length);

          this.recentOrders = [...orders]
            .sort((a, b) =>
              new Date(b.date).getTime() - new Date(a.date).getTime()
            )
            .slice(0, 5)
            .map(order => ({
              id: `#ORD${String(order.id).padStart(3, '0')}`,
              customer: order.customerName || 'Walk-in Customer',
              type: order.orderType,
              amount: `₹${Number(order.total).toFixed(2)}`,
              status: order.status
            }));

          this.cdr.markForCheck();
        },
        error: error => console.error('Dashboard orders error:', error)
      })
    );

    // Load menu items
    this.subscriptions.add(
      this.menuService.loadMenuItems().subscribe({
        next: items => {
          this.stats[2].value = String(items.length);
          this.cdr.markForCheck();
        },
        error: error => console.error('Dashboard menu error:', error)
      })
    );

    // Load inventory items
    this.subscriptions.add(
      this.inventoryService.loadInventory().subscribe({
        next: items => {
          this.lowStockItems = items
            .filter(item => item.quantity <= item.minimumStock)
            .map(item => ({
              name: item.name,
              quantity: `${item.quantity} ${item.unit}`,
              minimum: `${item.minimumStock} ${item.unit}`
            }));

          this.stats[3].value = String(this.lowStockItems.length);
          this.cdr.markForCheck();
        },
        error: error => console.error('Dashboard inventory error:', error)
      })
    );
  }


  showDashboard(): void {
  this.showSettings = false;
  this.showMenu = false;
  this.showInventory = false;
  this.showOrders = false;
  this.showReports = false;

  // Refresh dashboard data from PostgreSQL
  this.loadDashboardData();
}

openMenu(): void {
  this.showSettings = false;
  this.showInventory = false;
  this.showOrders = false;
  this.showMenu = true;
}

openOrders(): void {
  this.showSettings = false;
  this.showMenu = false;
  this.showInventory = false;
  this.showOrders = true;
}

openInventory(): void {
  this.showSettings = false;
  this.showMenu = false;
  this.showOrders = false;
  this.showInventory = true;
}

openReports(): void {
  this.showMenu = false;
  this.showInventory = false;
  this.showOrders = false;
  this.showSettings = false;
  this.showReports = true;
}

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
