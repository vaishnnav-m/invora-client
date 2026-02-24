import { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Plus, Search, Calendar, Package as Box } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Label } from '../../components/ui/Label';
import { useCustomers } from '../../hooks/useCostomer';
import { useInventoryItems } from '../../hooks/useInventory';
import { useSales, useCreateSale } from '../../hooks/useSales';
import {
   Pagination,
   PaginationContent,
   PaginationEllipsis,
   PaginationItem,
   PaginationLink,
   PaginationNext,
   PaginationPrevious,
} from "../../components/ui/Pagination";
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import type { Sale, Customer, InventoryItem } from '../../types';
import { type CreateSalesDto } from '../../api/sales';
import { toast } from 'sonner';

interface SalesErrors {
   date?: string;
   itemId?: string;
   customerName?: string;
   quantity?: string;
}

export default function SalesList() {
   const { userId } = useAuth();
   const [page, setPage] = useState(1);
   const [limit] = useState(10);
   const [searchTerm, setSearchTerm] = useState('');
   const [isModalOpen, setIsModalOpen] = useState(false);

   // Modal internal search/filter state
   const [customerQuery, setCustomerQuery] = useState('');
   const [itemQuery, setItemQuery] = useState('');
   const [errors, setErrors] = useState<SalesErrors>({});

   const { data: salesDataRaw, isLoading: isLoadingSales } = useSales(page, limit);
   const { data: inventoryDataRaw, isLoading: isLoadingItems } = useInventoryItems(1, 10, itemQuery);
   const { data: customersDataRaw, isLoading: isLoadingCustomers } = useCustomers(1, 10, customerQuery);
   const { mutate: recordSale, isPending: isRecording } = useCreateSale();

   const inventoryItems = inventoryDataRaw?.items || [];
   const customers = customersDataRaw?.customers || [];
   const sales = salesDataRaw?.sales || [];
   const pagination = salesDataRaw?.pagination;

   const [newSale, setNewSale] = useState<Partial<Sale & { customerId: string }>>({
      date: new Date().toISOString().split('T')[0],
      quantity: 1,
      paymentMethod: 'Cash'
   });

   const filteredSales = sales.filter((sale: Sale) =>
      sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.itemName.toLowerCase().includes(searchTerm.toLowerCase())
   );

   const handleOpenModal = () => {
      setIsModalOpen(true);
      setErrors({});
      setCustomerQuery('');
      setItemQuery('');
   };

   const calculateTotal = (itemId: string, qty: number) => {
      const item = inventoryItems.find(i => i.id === itemId);
      return item ? item.price * qty : 0;
   };

   const validate = (): boolean => {
      const newErrors: SalesErrors = {};

      if (!newSale.date) {
         newErrors.date = 'Date is required';
      }

      if (!newSale.itemId) {
         newErrors.itemId = 'Product is required';
      }

      if (!newSale.customerName) {
         newErrors.customerName = 'Customer is required';
      }

      if (!newSale.quantity || newSale.quantity <= 0) {
         newErrors.quantity = 'Valid quantity is required';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
   };

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!validate()) return;

      const item = inventoryItems.find(i => i.id === newSale.itemId);

      if (item && userId) {
         const saleData: CreateSalesDto = {
            itemId: item.id,
            quantity: newSale.quantity || 1,
            date: new Date(newSale.date || new Date()),
            customerId: newSale.customerId || 'walk-in',
            total: calculateTotal(item.id, newSale.quantity || 1),
            payment: newSale.paymentMethod || 'Cash',
            userId: userId
         };

         recordSale(saleData, {
            onSuccess: () => {
               toast.success('Sale recorded successfully!');
               setIsModalOpen(false);
               setNewSale({
                  date: new Date().toISOString().split('T')[0],
                  quantity: 1,
                  paymentMethod: 'Cash'
               });
            },
            onError: (error) => {
               console.error("Failed to record sale:", error);
               toast.error('Failed to record sale. Please try again.');
            }
         });
      }
   };

   const columns: Column<Sale>[] = [
      {
         header: "Date",
         accessorKey: "date",
         cell: (item) => (
            <span className="text-muted-foreground">
               {new Date(item.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
               })}
            </span>
         )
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
         cell: (item) => <span className="font-medium text-green-600 dark:text-green-400">₹{item.total.toFixed(2)}</span>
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
               {isLoadingSales ? (
                  <div className="p-8 text-center text-muted-foreground">Loading sales...</div>
               ) : (
                  <>
                     <DataTable
                        data={filteredSales}
                        columns={columns}
                        keyExtractor={(item) => item.id}
                        emptyMessage="No sales found."
                     />

                     {pagination && pagination.totalPages > 1 && (
                        <div className="mt-4">
                           <Pagination>
                              <PaginationContent>
                                 <PaginationItem>
                                    <PaginationPrevious
                                       href="#"
                                       onClick={(e) => {
                                          e.preventDefault();
                                          setPage((p) => Math.max(1, p - 1));
                                       }}
                                       className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    />
                                 </PaginationItem>

                                 {(() => {
                                    const totalPages = pagination.totalPages;
                                    const currentPage = page;
                                    const pageNumbers = [];

                                    if (totalPages <= 5) {
                                       for (let i = 1; i <= totalPages; i++) {
                                          pageNumbers.push(i);
                                       }
                                    } else {
                                       pageNumbers.push(1);
                                       if (currentPage > 3) pageNumbers.push(-1);

                                       const start = Math.max(2, currentPage - 1);
                                       const end = Math.min(totalPages - 1, currentPage + 1);

                                       for (let i = start; i <= end; i++) {
                                          pageNumbers.push(i);
                                       }

                                       if (currentPage < totalPages - 2) pageNumbers.push(-1);
                                       pageNumbers.push(totalPages);
                                    }

                                    return pageNumbers.map((p, i) => (
                                       p === -1 ? (
                                          <PaginationItem key={`ellipsis-${i}`}>
                                             <PaginationEllipsis />
                                          </PaginationItem>
                                       ) : (
                                          <PaginationItem key={p}>
                                             <PaginationLink
                                                href="#"
                                                isActive={page === p}
                                                onClick={(e) => {
                                                   e.preventDefault();
                                                   setPage(p);
                                                }}
                                                className="cursor-pointer"
                                             >
                                                {p}
                                             </PaginationLink>
                                          </PaginationItem>
                                       )
                                    ));
                                 })()}

                                 <PaginationItem>
                                    <PaginationNext
                                       href="#"
                                       onClick={(e) => {
                                          e.preventDefault();
                                          setPage((p) => Math.min(pagination.totalPages, p + 1));
                                       }}
                                       className={page >= pagination.totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    />
                                 </PaginationItem>
                              </PaginationContent>
                           </Pagination>
                        </div>
                     )}
                  </>
               )}
            </CardContent>
         </Card>

         <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Record New Sale"
            description="Enter sale details below."
         >
            <form onSubmit={handleSubmit} className="space-y-4">
               <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <div className="relative">
                     <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                     <Input
                        id="date"
                        type="date"
                        className={`pl-9 ${errors.date ? 'border-destructive' : ''}`}
                        value={newSale.date}
                        onChange={(e) => {
                           setNewSale({ ...newSale, date: e.target.value });
                           if (errors.date) setErrors({ ...errors, date: undefined });
                        }}
                        required
                     />
                  </div>
                  {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
               </div>

               <div className="space-y-2">
                  <Label htmlFor="item">Product</Label>
                  <SearchableSelect<InventoryItem>
                     value={newSale.itemId || ''}
                     onSelect={(item) => {
                        setNewSale({ ...newSale, itemId: item.id });
                        if (errors.itemId) setErrors({ ...errors, itemId: undefined });
                     }}
                     options={inventoryItems}
                     getLabel={(item) => `${item.name} (₹${item.price})`}
                     getValue={(item) => item.id}
                     onSearchChange={setItemQuery}
                     searchValue={itemQuery}
                     placeholder="Search product..."
                     isLoading={isLoadingItems}
                     error={!!errors.itemId}
                  />
                  {errors.itemId && <p className="text-xs text-destructive">{errors.itemId}</p>}
               </div>

               <div className="space-y-2">
                  <Label htmlFor="customer">Customer</Label>
                  <SearchableSelect<Customer | { id: string, name: string }>
                     value={newSale.customerName || ''}
                     onSelect={(c) => {
                        setNewSale({ ...newSale, customerName: c.name, customerId: c.id });
                        if (errors.customerName) setErrors({ ...errors, customerName: undefined });
                     }}
                     options={[
                        { id: 'walk-in', name: 'Walk-in Customer' },
                        ...customers
                     ]}
                     getLabel={(c) => c.name}
                     getValue={(c) => c.name}
                     onSearchChange={setCustomerQuery}
                     searchValue={customerQuery}
                     placeholder="Search customer..."
                     isLoading={isLoadingCustomers}
                     error={!!errors.customerName}
                  />
                  {errors.customerName && <p className="text-xs text-destructive">{errors.customerName}</p>}
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label htmlFor="quantity">Quantity</Label>
                     <Input
                        id="quantity"
                        type="number"
                        min="1"
                        className={errors.quantity ? 'border-destructive' : ''}
                        value={newSale.quantity}
                        onChange={(e) => {
                           setNewSale({ ...newSale, quantity: parseInt(e.target.value) });
                           if (errors.quantity) setErrors({ ...errors, quantity: undefined });
                        }}
                        required
                     />
                     {errors.quantity && <p className="text-xs text-destructive">{errors.quantity}</p>}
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
                        ₹{calculateTotal(newSale.itemId || '', newSale.quantity || 1).toFixed(2)}
                     </span>
                  </div>
               </div>

               <div className="flex justify-end gap-2 mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                     Cancel
                  </Button>
                  <Button type="submit" disabled={isRecording}>
                     {isRecording ? "Recording..." : "Complete Sale"}
                  </Button>
               </div>
            </form>
         </Modal>
      </div>
   );
}
