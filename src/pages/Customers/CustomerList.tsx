import { useState } from 'react';
import { Plus, Pencil, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Card, CardContent } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Label } from '../../components/ui/Label';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import {
   useCreateCustomer,
   useCustomers,
   useUpdateCustomer,
   useDeleteCustomer
} from '../../hooks/useCostomer';
import {
   Pagination,
   PaginationContent,
   PaginationEllipsis,
   PaginationItem,
   PaginationLink,
   PaginationNext,
   PaginationPrevious,
} from "../../components/ui/Pagination";
import type { CreateCustomerData } from '../../api/coustomers';
import type { Customer } from '../../types';
import { toast } from 'sonner';

interface CustomerErrors {
   name?: string;
   email?: string;
   mobile?: string;
   address?: string;
}

export default function CustomerList() {
   // const [searchTerm, setSearchTerm] = useState('');
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [currentCustomer, setCurrentCustomer] = useState<Partial<Customer>>({});
   const [errors, setErrors] = useState<CustomerErrors>({});
   const [isEditing, setIsEditing] = useState(false);
   const [deleteId, setDeleteId] = useState<string | null>(null);
   const [page, setPage] = useState(1);
   const [limit] = useState(10);

   const { data, isLoading } = useCustomers(page, limit);
   const { mutate: createItem, isPending: isCreating } = useCreateCustomer();
   const { mutate: updateItem, isPending: isUpdating } = useUpdateCustomer();
   const { mutate: deleteItem } = useDeleteCustomer();

   const customers = data?.customers || [];
   const pagination = data?.pagination;

   const safeCustomers = Array.isArray(customers) ? customers : [];

   const handleOpenModal = (customer?: Customer) => {
      if (customer) {
         setCurrentCustomer(customer);
         setIsEditing(true);
      } else {
         setCurrentCustomer({
            name: '',
            email: '',
            mobile: '',
            address: ''
         });
         setIsEditing(false);
      }
      setIsModalOpen(true);
      setErrors({});
   };

   const handleDeleteClick = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setDeleteId(id);
   };

   const handleConfirmDelete = () => {
      if (deleteId) {
         deleteItem(deleteId, {
            onSuccess: () => {
               toast.success('Customer deleted successfully!');
               setDeleteId(null);
            },
            onError: (error: any) => {
               console.error("Failed to delete customer:", error);
               const errorMessage = error?.response?.data?.message || 'Failed to delete customer. Please try again.';
               toast.error(errorMessage);
            }
         });
      }
   };

   const validate = (): boolean => {
      const newErrors: CustomerErrors = {};

      if (!currentCustomer.name?.trim()) {
         newErrors.name = 'Full name is required';
      }

      if (!currentCustomer.email?.trim()) {
         newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentCustomer.email)) {
         newErrors.email = 'Invalid email format';
      }

      if (!currentCustomer.mobile?.trim()) {
         newErrors.mobile = 'Mobile number is required';
      } else if (!/^\d{10}$/.test(currentCustomer.mobile.replace(/\s/g, ''))) {
         newErrors.mobile = 'Invalid mobile number (10 digits required)';
      }

      if (!currentCustomer.address?.trim()) {
         newErrors.address = 'Address is required';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
   };

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();

      if (!validate()) return;

      if (isEditing && currentCustomer.id) {
         updateItem({ id: currentCustomer.id, data: currentCustomer }, {
            onSuccess: () => {
               toast.success('Customer updated successfully!');
               setIsModalOpen(false);
            },
            onError: (error: any) => {
                  console.error("Failed to update customer:", error);
                  const errorMessage = error?.response?.data?.message || 'Failed to update customer. Please try again.';
                  toast.error(errorMessage);
               }
         });
      } else {
         createItem(currentCustomer as CreateCustomerData, {
            onSuccess: () => {
               toast.success('Customer created successfully!');
               setIsModalOpen(false);
            },
            onError: (error: any) => {
                  console.error("Failed to create customer:", error);
                  const errorMessage = error?.response?.data?.message || 'Failed to create customer. Please try again.';
                  toast.error(errorMessage);
               }
         });
      }
   };

   const columns: Column<Customer>[] = [
      {
         header: "Customer",
         cell: (item) => (
            <div className="flex items-center gap-3">
               <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs ring-1 ring-background">
                  {item.name.charAt(0)}
               </div>
               <span className="font-medium text-slate-900">{item.name}</span>
            </div>
         )
      },
      {
         header: "Contact Info",
         cell: (item) => (
            <div className="space-y-1">
               <div className="flex items-center text-sm text-muted-foreground">
                  <Mail className="mr-2 h-3 w-3" /> {item.email}
               </div>
               <div className="flex items-center text-sm text-muted-foreground">
                  <Phone className="mr-2 h-3 w-3" /> {item.mobile}
               </div>
            </div>
         )
      },
      {
         header: "Address",
         cell: (item) => (
            <div className="flex items-start text-sm text-muted-foreground max-w-50">
               <MapPin className="mr-2 h-3 w-3 mt-0.5 shrink-0" /> <span className="truncate">{item.address}</span>
            </div>
         )
      },
      {
         header: "Actions",
         className: "text-right",
         cell: (item) => (
            <div className="flex justify-end gap-2">
               <Button variant="ghost" size="icon" onClick={() => handleOpenModal(item)}>
                  <Pencil className="h-4 w-4 text-muted-foreground" />
               </Button>
               <Button variant="ghost" size="icon" onClick={(e) => handleDeleteClick(e, item.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
               </Button>
            </div>
         )
      }
   ];

   return (
      <div className="space-y-6">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Customers</h1>
            <Button onClick={() => handleOpenModal()}>
               <Plus className="mr-2 h-4 w-4" /> Add Customer
            </Button>
         </div>

         <Card className="border-0 bg-transparent ring-0 shadow-none">
            <CardContent className="p-0">
               {isLoading ? (
                  <div className="p-8 text-center text-muted-foreground">Loading customers...</div>
               ) : (
                  <>
                     <DataTable
                        data={safeCustomers}
                        columns={columns}
                        keyExtractor={(item) => item.id}
                        emptyMessage="No customers found."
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
            title={isEditing ? "Edit Customer" : "Add New Customer"}
            description={isEditing ? "Update customer details." : "Add a new customer to your records."}
         >
            <form onSubmit={handleSubmit} className="space-y-4">
               <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                     id="name"
                     value={currentCustomer.name || ''}
                     onChange={(e) => {
                        setCurrentCustomer({ ...currentCustomer, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                     }}
                     className={errors.name ? 'border-destructive' : ''}
                  />
                  {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label htmlFor="email">Email</Label>
                     <Input
                        id="email"
                        type="email"
                        value={currentCustomer.email || ''}
                        onChange={(e) => {
                           setCurrentCustomer({ ...currentCustomer, email: e.target.value });
                           if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        className={errors.email ? 'border-destructive' : ''}
                     />
                     {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="mobile">Mobile</Label>
                     <Input
                        id="mobile"
                        value={currentCustomer.mobile || ''}
                        onChange={(e) => {
                           setCurrentCustomer({ ...currentCustomer, mobile: e.target.value });
                           if (errors.mobile) setErrors({ ...errors, mobile: undefined });
                        }}
                        className={errors.mobile ? 'border-destructive' : ''}
                     />
                     {errors.mobile && <p className="text-xs text-destructive">{errors.mobile}</p>}
                  </div>
               </div>
               <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                     id="address"
                     value={currentCustomer.address || ''}
                     onChange={(e) => {
                        setCurrentCustomer({ ...currentCustomer, address: e.target.value });
                        if (errors.address) setErrors({ ...errors, address: undefined });
                     }}
                     className={errors.address ? 'border-destructive' : ''}
                  />
                  {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
               </div>
               <div className="flex justify-end gap-2 mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                     Cancel
                  </Button>
                  <Button type="submit" disabled={isCreating || isUpdating}>
                     {isCreating || isUpdating ? "Saving..." : (isEditing ? "Save Changes" : "Add Customer")}
                  </Button>
               </div>
            </form>
         </Modal>

         <ConfirmModal
            isOpen={!!deleteId}
            onClose={() => setDeleteId(null)}
            onConfirm={handleConfirmDelete}
            title="Delete Customer"
            description="Are you sure you want to delete this customer? This action cannot be undone."
            confirmText="Delete"
            variant="destructive"
         />
      </div>
   );
}
