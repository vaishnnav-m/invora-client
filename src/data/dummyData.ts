import type { Customer, InventoryItem, Sale, User } from '../types';

export const currentUser: User = {
   id: 'u1',
   name: 'Admin User',
   email: 'admin@inventory.com',
   role: 'admin',
   avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
};

export const inventoryData: InventoryItem[] = [
   { id: '1', name: 'Laptop Pro', description: 'High performance laptop', quantity: 15, price: 1200, category: 'Electronics' },
   { id: '2', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', quantity: 50, price: 25, category: 'Accessories' },
   { id: '3', name: 'Office Chair', description: 'Comfortable desk chair', quantity: 8, price: 150, category: 'Furniture' },
   { id: '4', name: 'USB-C Cable', description: 'Fast charging cable', quantity: 100, price: 15, category: 'Accessories' },
   { id: '5', name: 'Monitor 4K', description: '27-inch 4K Display', quantity: 12, price: 350, category: 'Electronics' },
];

export const customersData: Customer[] = [
   { id: 'c1', name: 'John Doe', address: '123 Main St, New York', mobile: '555-0123', email: 'john@example.com' },
   { id: 'c2', name: 'Jane Smith', address: '456 Oak Ave, Los Angeles', mobile: '555-5678', email: 'jane@example.com' },
   { id: 'c3', name: 'Bob Johnson', address: '789 Pine Ln, Chicago', mobile: '555-9012', email: 'bob@example.com' },
];

export const salesData: Sale[] = [
   { id: 's1', itemId: '1', itemName: 'Laptop Pro', quantity: 1, date: '2023-10-25', customerName: 'John Doe', total: 1200, paymentMethod: 'Card' },
   { id: 's2', itemId: '2', itemName: 'Wireless Mouse', quantity: 2, date: '2023-10-26', customerName: 'Jane Smith', total: 50, paymentMethod: 'Cash' },
   { id: 's3', itemId: '5', itemName: 'Monitor 4K', quantity: 1, date: '2023-10-27', customerName: 'Bob Johnson', total: 350, paymentMethod: 'Online' },
];
