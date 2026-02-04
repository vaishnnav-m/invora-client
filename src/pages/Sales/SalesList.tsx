import { useState } from 'react';
import { Plus, Search, Calendar, User, Package as Box } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Label } from '../../components/ui/Label';
import { salesData, inventoryData, customersData } from '../../data/dummyData';
import type { Sale } from '../../types';

export default function SalesList() {
   const [sales, setSales] = useState<Sale[]>(salesData);
   const [searchTerm, setSearchTerm] = useState('');
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [newSale, setNewSale] = useState<Partial<Sale>>({
      date: new Date().toISOString().split('T')[0],
      quantity: 1,
      paymentMethod: 'Cash'
   });

   const filteredSales = sales.filter(sale =>
      sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.itemName.toLowerCase().includes(searchTerm.toLowerCase())
   );

   const handleOpenModal = () => {
      setIsModalOpen(true);
   };

   const calculateTotal = (itemId: string, qty: number) => {
      const item = inventoryData.find(i => i.id === itemId);
      return item ? item.price * qty : 0;
   };

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const item = inventoryData.find(i => i.id === newSale.itemId);

      if (item) {
         const sale: Sale = {
            id: Math.random().toString(36).substr(2, 9),
            itemId: item.id,
            itemName: item.name,
            quantity: newSale.quantity || 1,
            date: newSale.date || new Date().toISOString().split('T')[0],
            customerName: newSale.customerName || 'Walk-in Customer',
            total: calculateTotal(item.id, newSale.quantity || 1),
            paymentMethod: newSale.paymentMethod as 'Cash' | 'Card' | 'Online',
         };
         setSales([sale, ...sales]);
         setIsModalOpen(false);
         setNewSale({
            date: new Date().toISOString().split('T')[0],
            quantity: 1,
            paymentMethod: 'Cash'
         });
      }
   };

   const columns: Column<Sale>[] = [
      {
         header: "Date",
         accessorKey: "date",
         cell: (item) => <span className="text-muted-foreground">{item.date}</span>
      },
      {
         header: "Customer",
         accessorKey: "customerName",
         className: "font-medium text-foreground"
      },
      {
         header: "Item",
         cell: (item) => (
            <div className="flex items-center text-sm text-muted-foreground">
               <Box className="mr-2 h-3 w-3 text-muted-foreground" /> {item.itemName}
            </div>
         )
      },
      {
         header: "Quantity",
         accessorKey: "quantity",
         className: "text-right"
      },
      {
         header: "Total",
         className: "text-right",
         cell: (item) => <span className="font-medium text-green-600 dark:text-green-400">${item.total.toFixed(2)}</span>
      },
      {
         header: "Payment",
         className: "text-right",
         cell: (item) => (
            <span className="inline-flex items-center px-2 py-1 rounded-md bg-secondary border border-secondary text-xs text-secondary-foreground">
               {item.paymentMethod}
            </span>
         )
      }
   ];

   return (
      <div className="space-y-6">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Sales</h1>
            <Button onClick={handleOpenModal}>
               <Plus className="mr-2 h-4 w-4" /> New Sale
            </Button>
         </div>

         <Card className="border-0 bg-transparent ring-0 shadow-none">
            <CardHeader className="p-0 pb-4">
               <div className="relative max-w-sm">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                     placeholder="Search sales..."
                     className="pl-9 bg-background"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
            </CardHeader>
            <CardContent className="p-0">
               <DataTable
                  data={filteredSales}
                  columns={columns}
                  keyExtractor={(item) => item.id}
                  emptyMessage="No sales found."
               />
            </CardContent>
         </Card>

         <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Record New Sale"
            description="Enter sale details below."
         >
            <form onSubmit={handleSubmit} className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label htmlFor="date">Date</Label>
                     <div className="relative">
                        <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                           id="date"
                           type="date"
                           className="pl-9"
                           value={newSale.date}
                           onChange={(e) => setNewSale({ ...newSale, date: e.target.value })}
                           required
                        />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="item">Product</Label>
                     <select
                        id="item"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        value={newSale.itemId || ''}
                        onChange={(e) => setNewSale({ ...newSale, itemId: e.target.value })}
                        required
                     >
                        <option value="">Select Item</option>
                        {inventoryData.map(item => (
                           <option key={item.id} value={item.id}>
                              {item.name} (${item.price})
                           </option>
                        ))}
                     </select>
                  </div>
               </div>

               <div className="space-y-2">
                  <Label htmlFor="customer">Customer</Label>
                  <div className="relative">
                     <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                     <Input
                        id="customer"
                        className="pl-9"
                        placeholder="Customer Name or 'Cash'"
                        list="customers"
                        value={newSale.customerName || ''}
                        onChange={(e) => setNewSale({ ...newSale, customerName: e.target.value })}
                        required
                     />
                     <datalist id="customers">
                        {customersData.map(c => (
                           <option key={c.id} value={c.name} />
                        ))}
                     </datalist>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label htmlFor="quantity">Quantity</Label>
                     <Input
                        id="quantity"
                        type="number"
                        min="1"
                        value={newSale.quantity}
                        onChange={(e) => setNewSale({ ...newSale, quantity: parseInt(e.target.value) })}
                        required
                     />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="payment">Payment Method</Label>
                     <select
                        id="payment"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={newSale.paymentMethod}
                        onChange={(e) => setNewSale({ ...newSale, paymentMethod: e.target.value as any })}
                     >
                        <option value="Cash">Cash</option>
                        <option value="Card">Card</option>
                        <option value="Online">Online</option>
                     </select>
                  </div>
               </div>

               <div className="pt-2">
                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-md border border-input">
                     <span className="text-sm font-medium text-muted-foreground">Total Amount:</span>
                     <span className="text-lg font-bold text-green-600">
                        ${calculateTotal(newSale.itemId || '', newSale.quantity || 1).toFixed(2)}
                     </span>
                  </div>
               </div>

               <div className="flex justify-end gap-2 mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                     Cancel
                  </Button>
                  <Button type="submit">
                     Complete Sale
                  </Button>
               </div>
            </form>
         </Modal>
      </div>
   );
}
