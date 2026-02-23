export interface ApiResponse<T> {
   success: boolean;
   message: string;
   data: T;
   pagination?: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
   };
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

export interface IPagination {
   total: number;
   page: number;
   limit: number;
   totalPages: number;
}
