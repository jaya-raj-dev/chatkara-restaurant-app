import { Component,ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService, MenuItem } from '../../shared/services/menu';
import { SettingsService } from '../../shared/services/settings';
import { OrdersService } from '../../shared/services/orders';
import { DatePipe } from '@angular/common';
import QRCode from 'qrcode';

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

type OrderStatus =
  | 'Pending'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

interface RestaurantOrder {
  id: number;
  orderType: string;
  tableNumber: number | null;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  packagingCharge: number;
  gstRate: number;
  gstAmount: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  date: string;
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [FormsModule,DatePipe],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders {

  menuItems: MenuItem[] = [];
  cartItems: CartItem[] = [];
  orders: RestaurantOrder[] = [];

  menuSearchText: string = '';

  orderType = 'Dine-in';
  customerName = '';
  customerPhone = '';
  tableNumber: number | null = null;

  // Restaurant Details
  restaurantName = 'Chatkara';
  restaurantAddress = 'Subhas Nagar, Begur, Bengaluru';
  restaurantPhone = '8553301581';
  restaurantGSTIN = '';

  

  // Temporary billing configuration
  gstRate = 5;
  packagingRate = 20;

  // Discount configuration
  discountType = 'fixed';
  discountValue = 0;

  // Payment
  paymentMethod = 'Cash';

  private nextOrderId = 1;

  // constructor(private menuService: MenuService) {
  //   this.menuService.menuItems$.subscribe((items: MenuItem[]) => {
  //     this.menuItems = items;
  //   });
  // }
//   constructor(
//   private menuService: MenuService,
//   private settingsService: SettingsService
// ) {
//   this.menuService.menuItems$.subscribe((items: MenuItem[]) => {
//     this.menuItems = items;
//   });

//   // Load restaurant and billing settings
//   this.settingsService.settings$.subscribe(settings => {
//     this.restaurantName = settings.restaurantName;
//     this.restaurantAddress = settings.restaurantAddress;
//     this.restaurantPhone = settings.restaurantPhone;
//     this.restaurantGSTIN = settings.restaurantGSTIN;
//     this.gstRate = settings.gstRate;
//     this.packagingRate = settings.packagingCharge;
//   });
// }
expandedOrderId: number | null = null;

toggleOrderDetails(orderId: number): void {
  this.expandedOrderId =
    this.expandedOrderId === orderId ? null : orderId;
}
constructor(
  private menuService: MenuService,
  private settingsService: SettingsService,
  private ordersService: OrdersService,
  private cdr: ChangeDetectorRef
) {
  // Load menu items
  this.menuService.menuItems$.subscribe((items: MenuItem[]) => {
    this.menuItems = items;
    this.cdr.markForCheck();
  });

  // Load restaurant and billing settings
  this.settingsService.settings$.subscribe(settings => {
    this.restaurantName = settings.restaurantName;
    this.restaurantAddress = settings.restaurantAddress;
    this.restaurantPhone = settings.restaurantPhone;
    this.restaurantGSTIN = settings.restaurantGSTIN;
    this.gstRate = settings.gstRate;
    this.packagingRate = settings.packagingCharge;
    this.cdr.markForCheck();
  });

  // Load saved orders from PostgreSQL
  this.ordersService.getOrders().subscribe({
    next: (orders) => {
      this.orders = orders;
      this.cdr.markForCheck();
      console.log('Orders loaded from database:', orders);
    },
    error: (error) => {
      console.error('Failed to load orders:', error);
    }
  });
}

  get availableMenuItems(): MenuItem[] {
    return this.menuItems.filter(item => item.available);
  }

  get subtotal(): number {
    return this.cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  get discountAmount(): number {
    const value = Math.max(0, Number(this.discountValue) || 0);

    const discount = this.discountType === 'percentage'
      ? this.subtotal * Math.min(value, 100) / 100
      : value;

    return Math.min(this.subtotal, discount);
  }

  get packagingCharge(): number {
    return this.orderType === 'Takeaway' ||
      this.orderType === 'Delivery'
      ? Math.max(0, Number(this.packagingRate) || 0)
      : 0;
  }

  get taxableAmount(): number {
    return Math.max(
      0,
      this.subtotal - this.discountAmount + this.packagingCharge
    );
  }

  get gstAmount(): number {
    const rate = Math.max(0, Number(this.gstRate) || 0);
    return this.taxableAmount * rate / 100;
  }

  get grandTotal(): number {
    return Math.round((this.taxableAmount + this.gstAmount) * 100) / 100;
  }

  get pendingOrders(): number {
    return this.orders.filter(order => order.status === 'Pending').length;
  }

  get preparingOrders(): number {
    return this.orders.filter(order => order.status === 'Preparing').length;
  }

  get completedOrders(): number {
    return this.orders.filter(order => order.status === 'Completed').length;
  }

  addToCart(item: MenuItem): void {
    const existingItem = this.cartItems.find(
      cartItem => cartItem.id === item.id
    );

    if (existingItem) {
      existingItem.quantity++;
    } else {
      this.cartItems.push({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1
      });
    }
  }

  increaseQuantity(item: CartItem): void {
    item.quantity++;
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      item.quantity--;
    } else {
      this.removeFromCart(item);
    }
  }

  removeFromCart(item: CartItem): void {
    this.cartItems = this.cartItems.filter(
      cartItem => cartItem.id !== item.id
    );
  }

  // placeOrder(): void {

  //   if (this.cartItems.length === 0) {
  //     alert('Please add food items before placing an order.');
  //     return;
  //   }

  //   if (
  //     this.orderType === 'Dine-in' &&
  //     (!this.tableNumber || this.tableNumber < 1)
  //   ) {
  //     alert('Please enter a valid table number.');
  //     return;
  //   }

  //   if (
  //     !Number.isFinite(Number(this.gstRate)) ||
  //     Number(this.gstRate) < 0
  //   ) {
  //     alert('Please enter a valid GST rate.');
  //     return;
  //   }

  //   if (
  //     !Number.isFinite(Number(this.packagingRate)) ||
  //     Number(this.packagingRate) < 0
  //   ) {
  //     alert('Please enter a valid packaging charge.');
  //     return;
  //   }

  //   const newOrder: RestaurantOrder = {
  //     id: this.nextOrderId++,
  //     orderType: this.orderType,
  //     tableNumber: this.orderType === 'Dine-in'
  //       ? this.tableNumber
  //       : null,
  //     customerName: this.customerName.trim(),
  //     customerPhone: this.customerPhone.trim(),
  //     items: this.cartItems.map(item => ({ ...item })),
  //     subtotal: this.subtotal,
  //     discount: this.discountAmount,
  //     packagingCharge: this.packagingCharge,
  //     gstRate: Number(this.gstRate),
  //     gstAmount: this.gstAmount,
  //     total: this.grandTotal,
  //     paymentMethod: this.paymentMethod,
  //     status: 'Pending',
  //     date: new Date().toLocaleString()
  //   };

  //   this.orders = [newOrder, ...this.orders];

  //   alert(`Order #${newOrder.id} placed successfully!`);

  //   // Reset order details
  //   this.cartItems = [];
  //   this.customerName = '';
  //   this.customerPhone = '';
  //   this.tableNumber = null;
  //   this.orderType = 'Dine-in';
  //   this.discountType = 'fixed';
  //   this.discountValue = 0;
  //   this.paymentMethod = 'Cash';
  // }

placeOrder(): void {

  if (this.cartItems.length === 0) {
    alert('Please add food items before placing an order.');
    return;
  }

  if (
    this.orderType === 'Dine-in' &&
    (!this.tableNumber || this.tableNumber < 1)
  ) {
    alert('Please enter a valid table number.');
    return;
  }

  if (
    !Number.isFinite(Number(this.gstRate)) ||
    Number(this.gstRate) < 0
  ) {
    alert('Please enter a valid GST rate.');
    return;
  }

  if (
    !Number.isFinite(Number(this.packagingRate)) ||
    Number(this.packagingRate) < 0
  ) {
    alert('Please enter a valid packaging charge.');
    return;
  }

  const orderData = {
    orderType: this.orderType,
    tableNumber: this.orderType === 'Dine-in'
      ? this.tableNumber
      : null,
    customerName: this.customerName.trim(),
    customerPhone: this.customerPhone.trim(),
    items: this.cartItems.map(item => ({ ...item })),
    subtotal: this.subtotal,
    discount: this.discountAmount,
    packagingCharge: this.packagingCharge,
    gstRate: Number(this.gstRate),
    gstAmount: this.gstAmount,
    total: this.grandTotal,
    paymentMethod: this.paymentMethod,
    status: 'Pending' as OrderStatus
  };

  // Save order in PostgreSQL
  this.ordersService.createOrder(orderData).subscribe({
    next: (savedOrder) => {

      // Add database-generated order to the UI
      this.orders = [savedOrder, ...this.orders];
      this.cdr.markForCheck();

      alert(`Order #${savedOrder.id} placed successfully!`);

      // Reset order details
      this.cartItems = [];
      this.customerName = '';
      this.customerPhone = '';
      this.tableNumber = null;
      this.orderType = 'Dine-in';
      this.discountType = 'fixed';
      this.discountValue = 0;
      this.paymentMethod = 'Cash';

      this.cdr.markForCheck();
    },

    error: (error) => {
      console.error('Failed to save order:', error);
      alert('Unable to save order. Please check your backend and try again.');
    }
  });
}


//   printBill(order: RestaurantOrder, layout: 'thermal' | 'a4'): void {
//   const printWindow = window.open('', '_blank', 'width=900,height=700');

//   if (!printWindow) {
//     alert('Please allow pop-ups to print the bill.');
//     return;
//   }

//   const safe = (value: string | number): string =>
//     String(value).replace(/[&<>"']/g, char => {
//       const entities: { [key: string]: string } = {
//         '&': '&amp;',
//         '<': '&lt;',
//         '>': '&gt;',
//         '"': '&quot;',
//         "'": '&#39;'
//       };
//       return entities[char];
//     });

//   const itemRows = order.items.map(item => `
//     <tr>
//       <td>${safe(item.name)}</td>
//       <td class="center">${item.quantity}</td>
//       <td class="right">₹${item.price.toFixed(2)}</td>
//       <td class="right">₹${(item.price * item.quantity).toFixed(2)}</td>
//     </tr>
//   `).join('');

//   const isThermal = layout === 'thermal';

//   printWindow.document.write(`
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <title>Chatkara Bill - Order #${order.id}</title>
//      <style>
//   @page {
//     size: ${isThermal ? '80mm auto' : 'A4'};
//     margin: ${isThermal ? '0' : '15mm'};
//   }

//   * {
//     box-sizing: border-box;
//   }

//   html, body {
//     margin: 0;
//     padding: 0;
//     font-family: Arial, sans-serif;
//     color: #222;
//   }

//   body {
//     width: ${isThermal ? '65mm' : '100%'};
//     max-width: 100%;
//     margin: 0 auto;
//     font-size: ${isThermal ? '10px' : '14px'};
//   }

//   h1 {
//     text-align: center;
//     margin-bottom: 5px;
//   }

//   .center {
//     text-align: center;
//   }

//   .right {
//     text-align: right;
//   }

//   .muted {
//     color: #666;
//   }

//   .line {
//     border-top: 1px dashed #777;
//     margin: 10px 0;
//   }

//   .details p {
//     margin: 5px 0;
//   }

//   table {
//     width: 100%;
//     table-layout: fixed;
//     border-collapse: collapse;
//     margin-top: 12px;
//   }

//   th, td {
//     padding: 5px 1px;
//     border-bottom: 1px solid #ddd;
//     font-size: ${isThermal ? '9px' : '14px'};
//   }

//   th:nth-child(1),
//   td:nth-child(1) {
//     width: 36%;
//     text-align: left;
//     overflow-wrap: anywhere;
//   }

//   th:nth-child(2),
//   td:nth-child(2) {
//     width: 12%;
//     text-align: center;
//   }

//   th:nth-child(3),
//   td:nth-child(3) {
//     width: 25%;
//     text-align: right;
//     white-space: nowrap;
//   }

//   th:nth-child(4),
//   td:nth-child(4) {
//     width: 27%;
//     text-align: right;
//     white-space: nowrap;
//   }

//   .totals {
//     width: 100%;
//     margin-top: 15px;
//   }

//   .total-row {
//     display: flex;
//     justify-content: space-between;
//     align-items: center;
//     width: 100%;
//     gap: 3px;
//     padding: 5px 0;
//   }

//   .total-row span {
//     flex: 1;
//     min-width: 0;
//   }

//   .total-row strong {
//     white-space: nowrap;
//     flex-shrink: 0;
//     text-align: right;
//   }

//   .grand-total {
//     font-size: 1.3em;
//     font-weight: bold;
//     border-top: 2px solid #222;
//     padding-top: 10px;
//     margin-top: 8px;
//   }

//   .footer {
//     text-align: center;
//     margin-top: 25px;
//     width: 100%;
//   }

//   @media screen {
//     body {
//       padding: 10px;
//     }
//   }

//   @media print {
//     html, body {
//       margin: 0 auto;
//       padding: 0;
//     }
//   }
// </style>
//     </head>
//     <body>
//       <h1>${safe(this.restaurantName)}</h1>
//       <p class="center">${safe(this.restaurantAddress)}</p>
//       <p class="center">Phone: ${safe(this.restaurantPhone)}</p>
//       ${this.restaurantGSTIN ? `
//   <p class="center">GSTIN: ${safe(this.restaurantGSTIN)}</p>
// ` : ''}

//       <div class="line"></div>

//       <h2 class="center">CUSTOMER BILL</h2>

//       <div class="details">
//         <p><strong>Bill No:</strong> ${order.id}</p>
//         <p><strong>Date:</strong> ${safe(order.date)}</p>
//         <p><strong>Order Type:</strong> ${safe(order.orderType)}</p>
//         ${order.tableNumber ? `<p><strong>Table:</strong> ${order.tableNumber}</p>` : ''}
//         ${order.customerName ? `<p><strong>Customer:</strong> ${safe(order.customerName)}</p>` : ''}
//         ${order.customerPhone ? `<p><strong>Phone:</strong> ${safe(order.customerPhone)}</p>` : ''}
//       </div>

//       <div class="line"></div>

//       <table>
//         <thead>
//           <tr>
//             <th>Item</th>
//             <th>Qty</th>
//             <th class="right">Price</th>
//             <th class="right">Amount</th>
//           </tr>
//         </thead>
//         <tbody>${itemRows}</tbody>
//       </table>

//       <div class="totals">
//         <div class="total-row">
//           <span>Food Subtotal</span>
//           <strong>₹${order.subtotal.toFixed(2)}</strong>
//         </div>
//         <div class="total-row">
//           <span>Discount</span>
//           <strong>- ₹${order.discount.toFixed(2)}</strong>
//         </div>
//         <div class="total-row">
//           <span>Packaging</span>
//           <strong>₹${order.packagingCharge.toFixed(2)}</strong>
//         </div>
//         <div class="total-row">
//           <span>GST (${order.gstRate}%)</span>
//           <strong>₹${order.gstAmount.toFixed(2)}</strong>
//         </div>
//         <div class="total-row grand-total">
//           <span>Grand Total</span>
//           <strong>₹${order.total.toFixed(2)}</strong>
//         </div>
//         <div class="total-row">
//           <span>Payment Method</span>
//           <strong>${safe(order.paymentMethod)}</strong>
//         </div>
//       </div>

//       <div class="line"></div>
//       <div class="footer">
//         <strong>Thank you for visiting ${safe(this.restaurantName)}!</strong>
//         <p class="muted">Please visit again.</p>
//       </div>

//       <script>
//         window.onload = function() {
//           window.print();
//         };
//       </script>
//     </body>
//     </html>
//   `);

//   printWindow.document.close();
// }


async printBill(
  order: RestaurantOrder,
  layout: 'thermal' | 'a4'
): Promise<void> {

  // Open print window before awaiting QR generation.
  const printWindow = window.open('', '_blank', 'width=900,height=700');

  if (!printWindow) {
    alert('Please allow pop-ups to print the bill.');
    return;
  }

  const safe = (value: string | number): string =>
    String(value).replace(/[&<>"']/g, char => {
      const entities: { [key: string]: string } = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      };
      return entities[char];
    });

  const isThermal = layout === 'thermal';

  // Chatkara UPI payment details
  const upiId = 'q232949864@ybl';
  const payeeName = 'Chatkara';
  const amount = Number(order.total).toFixed(2);

  // Generate dynamic UPI payment link.
  const upiLink =
    `upi://pay?pa=${encodeURIComponent(upiId)}` +
    `&pn=${encodeURIComponent(payeeName)}` +
    `&am=${amount}` +
    `&cu=INR` +
    `&tn=${encodeURIComponent('Bill Payment Order #' + order.id)}`;

  let qrCodeImage: string;

  try {
    qrCodeImage = await QRCode.toDataURL(upiLink, {
      width: 300,
      margin: 2,
      errorCorrectionLevel: 'M'
    });
  } catch (error) {
    console.error('QR code generation failed:', error);
    alert('Unable to generate payment QR code.');
    printWindow.close();
    return;
  }

  // Generate item rows.
  const itemRows = order.items.map(item => `
    <tr>
      <td>${safe(item.name)}</td>
      <td class="center">${item.quantity}</td>
      <td class="right">₹${Number(item.price).toFixed(2)}</td>
      <td class="right">₹${(Number(item.price) * item.quantity).toFixed(2)}</td>
    </tr>
  `).join('');

  // Write bill HTML.
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Chatkara Bill - Order #${safe(order.id)}</title>

      <style>
        @page {
          size: ${isThermal ? '80mm auto' : 'A4'};
          margin: ${isThermal ? '0' : '15mm'};
        }

        * {
          box-sizing: border-box;
        }

        html, body {
          margin: 0;
          padding: 0;
          font-family: Arial, sans-serif;
          color: #222;
        }

        body {
          width: ${isThermal ? '65mm' : '100%'};
          max-width: 100%;
          margin: 0 auto;
          font-size: ${isThermal ? '10px' : '14px'};
        }

        h1 {
          text-align: center;
          margin-bottom: 5px;
        }

        h2 {
          font-size: ${isThermal ? '15px' : '20px'};
        }

        p {
          overflow-wrap: anywhere;
        }

        .center {
          text-align: center;
        }

        .right {
          text-align: right;
        }

        .muted {
          color: #666;
        }

        .line {
          border-top: 1px dashed #777;
          margin: 10px 0;
        }

        .details p {
          margin: 5px 0;
        }

        table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          margin-top: 12px;
        }

        th, td {
          padding: 5px 1px;
          border-bottom: 1px solid #ddd;
          font-size: ${isThermal ? '9px' : '14px'};
          overflow-wrap: anywhere;
        }

        th:nth-child(1),
        td:nth-child(1) {
          width: 36%;
          text-align: left;
        }

        th:nth-child(2),
        td:nth-child(2) {
          width: 12%;
          text-align: center;
        }

        th:nth-child(3),
        td:nth-child(3) {
          width: 25%;
          text-align: right;
          white-space: nowrap;
        }

        th:nth-child(4),
        td:nth-child(4) {
          width: 27%;
          text-align: right;
          white-space: nowrap;
        }

        .totals {
          width: 100%;
          margin-top: 15px;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          gap: 3px;
          padding: 5px 0;
        }

        .total-row span {
          flex: 1;
          min-width: 0;
        }

        .total-row strong {
          white-space: nowrap;
          flex-shrink: 0;
          text-align: right;
        }

        .grand-total {
          font-size: 1.3em;
          font-weight: bold;
          border-top: 2px solid #222;
          padding-top: 10px;
          margin-top: 8px;
        }

        /* UPI QR section */
        .payment-qr {
          text-align: center;
          margin: 15px auto;
          padding: 8px 0;
          page-break-inside: avoid;
          break-inside: avoid;
          width: 100%;
        }

        .payment-qr .scan-title {
          font-size: ${isThermal ? '13px' : '18px'};
          font-weight: bold;
          margin-bottom: 8px;
        }

        .payment-qr img {
          width: ${isThermal ? '38mm' : '50mm'};
          height: auto;
          display: block;
          margin: 8px auto;
        }

        .payment-qr p {
          margin: 4px 0;
          font-size: ${isThermal ? '9px' : '12px'};
        }

        .payment-qr .qr-amount {
          font-weight: bold;
          font-size: ${isThermal ? '12px' : '16px'};
        }

        .footer {
          text-align: center;
          margin-top: 20px;
          width: 100%;
          padding-bottom: 10px;
        }

        @media screen {
          body {
            padding: 10px;
          }
        }

        @media print {
          html, body {
            margin: 0 auto;
            padding: 0;
          }
        }
      </style>
    </head>

    <body>

      <h1>${safe(this.restaurantName)}</h1>

      <p class="center">${safe(this.restaurantAddress)}</p>
      <p class="center">Phone: ${safe(this.restaurantPhone)}</p>

      ${this.restaurantGSTIN
        ? `<p class="center">GSTIN: ${safe(this.restaurantGSTIN)}</p>`
        : ''
      }

      <div class="line"></div>

      <h2 class="center">CUSTOMER BILL</h2>

      <div class="details">
        <p><strong>Bill No:</strong> ${safe(order.id)}</p>
        <p><strong>Date:</strong> ${safe(order.date)}</p>
        <p><strong>Order Type:</strong> ${safe(order.orderType)}</p>

        ${order.tableNumber
          ? `<p><strong>Table:</strong> ${safe(order.tableNumber)}</p>`
          : ''
        }

        ${order.customerName
          ? `<p><strong>Customer:</strong> ${safe(order.customerName)}</p>`
          : ''
        }

        ${order.customerPhone
          ? `<p><strong>Phone:</strong> ${safe(order.customerPhone)}</p>`
          : ''
        }
      </div>

      <div class="line"></div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th class="right">Price</th>
            <th class="right">Amount</th>
          </tr>
        </thead>

        <tbody>
          ${itemRows}
        </tbody>
      </table>

      <div class="totals">

        <div class="total-row">
          <span>Food Subtotal</span>
          <strong>₹${Number(order.subtotal).toFixed(2)}</strong>
        </div>

        <div class="total-row">
          <span>Discount</span>
          <strong>- ₹${Number(order.discount).toFixed(2)}</strong>
        </div>

        <div class="total-row">
          <span>Packaging</span>
          <strong>₹${Number(order.packagingCharge).toFixed(2)}</strong>
        </div>

        <div class="total-row">
          <span>GST (${safe(order.gstRate)}%)</span>
          <strong>₹${Number(order.gstAmount).toFixed(2)}</strong>
        </div>

        <div class="total-row grand-total">
          <span>Grand Total</span>
          <strong>₹${amount}</strong>
        </div>

        <div class="total-row">
          <span>Payment Method</span>
          <strong>${safe(order.paymentMethod)}</strong>
        </div>

      </div>

      <div class="line"></div>

      <!-- Dynamic UPI QR Code -->
      <div class="payment-qr">

        <div class="scan-title">SCAN &amp; PAY</div>

        <img
          src="${qrCodeImage}"
          alt="Chatkara UPI Payment QR"
        >

        <p class="qr-amount">Pay ₹${amount}</p>

        <p>UPI ID: ${safe(upiId)}</p>

        <p>Pay to ${safe(payeeName)}</p>

      </div>

      <div class="line"></div>

      <div class="footer">
        <strong>Thank you for visiting ${safe(this.restaurantName)}!</strong>
        <p class="muted">Please visit again.</p>
      </div>

      <script>
        window.onload = function() {
          window.focus();
          window.print();
        };
      </script>

    </body>
    </html>
  `);

  printWindow.document.close();
}


updateOrderStatus(order: RestaurantOrder, newStatus: OrderStatus): void {
  const previousStatus = order.status;

  this.ordersService.updateOrderStatus(order.id, newStatus).subscribe({
    next: (updatedOrder) => {
      order.status = updatedOrder.status;
      this.cdr.markForCheck();
      console.log('Order status updated successfully');
    },
    error: (error) => {
      order.status = previousStatus;
      this.cdr.markForCheck();
      console.error('Failed to update order status:', error);
      alert('Unable to update order status. Please try again.');
    }
  });
}

scrollToOrderForm(): void {
  document.getElementById('order-form')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}
deleteOrder(order: RestaurantOrder): void {

  const confirmDelete = confirm(
    `Are you sure you want to delete Order #${order.id}?`
  );

  if (!confirmDelete) {
    return;
  }

  this.ordersService.deleteOrder(order.id).subscribe({

    next: () => {
      this.orders = this.orders.filter(
        existingOrder => existingOrder.id !== order.id
      );

      if (this.expandedOrderId === order.id) {
        this.expandedOrderId = null;
      }

      this.cdr.markForCheck();

      alert(`Order #${order.id} deleted successfully.`);
    },

    error: (error) => {
      console.error('Failed to delete order:', error);
      alert('Unable to delete order. Please try again.');
    }

  });
}
}


