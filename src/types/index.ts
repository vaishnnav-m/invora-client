export interface User {
   id: string;
   name: string;
   email: string;
   role: 'admin' | 'user';
   avatar?: string;
}

export interface InventoryItem {
   id: string;
   name: string;
   description: string;
   quantity: number;
   price: number;
   category: string;
}

export interface Customer {
   id: string;
   name: string;
   address: string;
   mobile: string;
   email: string;
}

export interface Sale {
   id: string;
   itemId: string;
   itemName: string;
   quantity: number;
   date: string;
   customerName: string;
   total: number;
   paymentMethod: 'Cash' | 'Card' | 'Online';
}

export interface DashboardStats {
   totalItems: number;
   totalCustomers: number;
   totalSales: number;
   revenue: number;
}
