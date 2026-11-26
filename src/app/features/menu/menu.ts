import { Component,ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService, MenuItem } from '../../shared/services/menu';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
  

})


export class Menu {

constructor(
  private menuService: MenuService,
  private cdr: ChangeDetectorRef
) {
  this.menuService.loadMenuItems().subscribe({
    next: (items) => {
      this.menuItems = items;

      // Update the view after the API response
      // this.cdr.detectChanges();
      this.cdr.markForCheck();

      console.log('Menu loaded from database:', items);
    },
    error: (error) => {
      console.error('Failed to load menu items:', error);
    }
  });
}

  searchText = '';
  selectedCategory = 'All';

  showForm = false;
  isEditing = false;

  categories = [
    'Starters',
    'Main Course',
    'Biryani',
    'Chinese',
    'Beverages',
    'Desserts'
  ];

  menuItems: MenuItem[] = [];
  newItem: MenuItem = this.emptyItem();

  emptyItem(): MenuItem {
    return {
      id: 0,
      name: '',
      category: 'Starters',
      price: 0,
      description: '',
      available: true
    };
  }

  get filteredItems(): MenuItem[] {
    return this.menuItems.filter(item => {

      const matchesSearch =
        item.name.toLowerCase().includes(
          this.searchText.toLowerCase()
        );

      const matchesCategory =
        this.selectedCategory === 'All' ||
        item.category === this.selectedCategory;

      return matchesSearch && matchesCategory;

    });
  }

  get availableCount(): number {
    return this.menuItems.filter(item => item.available).length;
  }

  openAddForm(): void {
    this.isEditing = false;
    this.newItem = this.emptyItem();
    this.showForm = true;
  }

  editItem(item: MenuItem): void {
    this.isEditing = true;
    this.newItem = { ...item };
    this.showForm = true;
  }


saveItem(): void {
  if (
    !this.newItem.name.trim() ||
    this.newItem.price <= 0
  ) {
    return;
  }

  // Remove the ID because the backend generates IDs for new items.
  const { id, ...itemData } = this.newItem;

  if (this.isEditing) {
    // Update existing food item in PostgreSQL
    this.menuService.updateMenuItem(id, itemData).subscribe({
      next: () => {
        this.menuItems = this.menuService.getMenuItems();
        this.closeForm();
        console.log('Menu item updated successfully');
      },
      error: (error) => {
        console.error('Failed to update menu item:', error);
        alert('Unable to update menu item. Please try again.');
      }
    });

  } else {
    // Add new food item to PostgreSQL
    this.menuService.addMenuItem(itemData).subscribe({
      next: () => {
        this.menuItems = this.menuService.getMenuItems();
        this.cdr.markForCheck();
        this.closeForm();
        console.log('Menu item added successfully');
      },
      error: (error) => {
        console.error('Failed to add menu item:', error);
        alert('Unable to add menu item. Please try again.');
      }
    });
  }
}

//   deleteItem(id: number): void {

//   const confirmed = window.confirm(
//     'Are you sure you want to delete this food item?'
//   );

//   if (confirmed) {

//     this.menuItems = this.menuItems.filter(
//       item => item.id !== id
//     );

//     // Update shared menu service
//     this.menuService.setMenuItems(this.menuItems);
//   }
// }


deleteItem(id: number): void {
  if (!confirm('Are you sure you want to delete this menu item?')) {
    return;
  }

  this.menuService.deleteMenuItem(id).subscribe({
    next: () => {
      this.menuItems = [...this.menuService.getMenuItems()];

      // Notify Angular to refresh the UI
      this.cdr.markForCheck();

      console.log('Menu item deleted successfully');
    },
    error: (error) => {
      console.error('Delete API error:', error);
      alert('Unable to delete menu item. Please try again.');
    }
  });
}



  toggleAvailability(item: MenuItem): void {
    item.available = !item.available;
    this.menuService.setMenuItems(this.menuItems);
  }

  closeForm(): void {
    this.showForm = false;
    this.newItem = this.emptyItem();
  }

}
