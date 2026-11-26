import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  InventoryService,
  InventoryItem
} from '../../shared/services/inventory';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css'
})
export class Inventory {

  searchText = '';
  selectedCategory = 'All';
  showAddForm = false;
  editingItemId: number | null = null;

  inventoryItems: InventoryItem[] = [];

  newItem = {
    name: '',
    category: 'Grains',
    quantity: 0,
    unit: 'kg',
    minimumStock: 5
  };

  constructor(
    private inventoryService: InventoryService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadInventory();
  }

  // Load inventory from PostgreSQL
  loadInventory(): void {
    this.inventoryService.loadInventory().subscribe({
      next: (items) => {
        this.inventoryItems = items;
        this.cdr.markForCheck();

        console.log('Inventory loaded from database:', items);
      },
      error: (error) => {
        console.error('Failed to load inventory:', error);
        alert('Unable to load inventory. Please check the backend.');
      }
    });
  }

  // Open Add Form
  openAddForm(): void {
    this.editingItemId = null;

    this.newItem = {
      name: '',
      category: 'Grains',
      quantity: 0,
      unit: 'kg',
      minimumStock: 5
    };

    this.showAddForm = true;
  }

  // Open Edit Form
  openEditForm(item: InventoryItem): void {
    this.editingItemId = item.id;

    this.newItem = {
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minimumStock: item.minimumStock
    };

    this.showAddForm = true;
  }

  closeAddForm(): void {
    this.showAddForm = false;
  }

  // Add or Update Inventory Item
  saveInventoryItem(): void {
    if (!this.newItem.name.trim()) {
      alert('Please enter an item name.');
      return;
    }

    if (
      this.newItem.quantity < 0 ||
      this.newItem.minimumStock < 0
    ) {
      alert('Quantity cannot be negative.');
      return;
    }

    const itemData = {
      name: this.newItem.name.trim(),
      category: this.newItem.category,
      quantity: Number(this.newItem.quantity),
      unit: this.newItem.unit,
      minimumStock: Number(this.newItem.minimumStock)
    };

    if (this.editingItemId !== null) {

      // Update existing item in PostgreSQL
      this.inventoryService.updateInventoryItem(
        this.editingItemId,
        itemData
      ).subscribe({
        next: () => {
          this.inventoryItems = [
            ...this.inventoryService.getInventoryItems()
          ];

          this.cdr.markForCheck();
          this.closeAddForm();

          console.log('Inventory item updated successfully');
        },
        error: (error) => {
          console.error('Failed to update inventory:', error);
          alert('Unable to update inventory item.');
        }
      });

    } else {

      // Add new item to PostgreSQL
      this.inventoryService.addInventoryItem(itemData).subscribe({
        next: () => {
          this.inventoryItems = [
            ...this.inventoryService.getInventoryItems()
          ];

          this.cdr.markForCheck();
          this.closeAddForm();

          console.log('Inventory item added successfully');
        },
        error: (error) => {
          console.error('Failed to add inventory:', error);
          alert('Unable to add inventory item.');
        }
      });
    }
  }

  // Delete Inventory Item
  deleteItem(item: InventoryItem): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${item.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.inventoryService.deleteInventoryItem(item.id).subscribe({
      next: () => {
        this.inventoryItems = [
          ...this.inventoryService.getInventoryItems()
        ];

        this.cdr.markForCheck();

        console.log('Inventory item deleted successfully');
      },
      error: (error) => {
        console.error('Failed to delete inventory:', error);
        alert('Unable to delete inventory item.');
      }
    });
  }

  // Increase Stock
  addStock(item: InventoryItem): void {
    this.updateStock(item, item.quantity + 1);
  }

  // Decrease Stock
  removeStock(item: InventoryItem): void {
    if (item.quantity > 0) {
      this.updateStock(item, item.quantity - 1);
    }
  }

  // Save stock changes in PostgreSQL
  private updateStock(
    item: InventoryItem,
    newQuantity: number
  ): void {
    const itemData = {
      name: item.name,
      category: item.category,
      quantity: newQuantity,
      unit: item.unit,
      minimumStock: item.minimumStock
    };

    this.inventoryService.updateInventoryItem(
      item.id,
      itemData
    ).subscribe({
      next: () => {
        this.inventoryItems = [
          ...this.inventoryService.getInventoryItems()
        ];

        this.cdr.markForCheck();

        console.log('Stock updated successfully');
      },
      error: (error) => {
        console.error('Failed to update stock:', error);
        alert('Unable to update stock. Please try again.');
      }
    });
  }

  // Total Items
  get totalItems() {
    return this.inventoryItems.length;
  }

  // In Stock Items
  get inStockItems() {
    return this.inventoryItems.filter(
      item => item.quantity > item.minimumStock
    ).length;
  }

  // Low Stock Items
  get lowStockItems() {
    return this.inventoryItems.filter(
      item =>
        item.quantity > 0 &&
        item.quantity <= item.minimumStock
    ).length;
  }

  // Out of Stock Items
  get outOfStockItems() {
    return this.inventoryItems.filter(
      item => item.quantity <= 0
    ).length;
  }

  // Search and Category Filter
  get filteredItems() {
    return this.inventoryItems.filter(item => {

      const matchesSearch = item.name.toLowerCase()
        .includes(this.searchText.toLowerCase());

      const matchesCategory =
        this.selectedCategory === 'All' ||
        item.category === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  // Stock Status
  getStatus(item: InventoryItem): string {
    if (item.quantity <= 0) {
      return 'Out of Stock';
    }

    if (item.quantity <= item.minimumStock) {
      return 'Low Stock';
    }

    return 'In Stock';
  }
}
