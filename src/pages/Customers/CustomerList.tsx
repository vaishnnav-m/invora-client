import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Label } from '../../components/ui/Label';
import { customersData } from '../../data/dummyData';
import type { Customer } from '../../types';

export default function CustomerList() {
   const [customers, setCustomers] = useState<Customer[]>(customersData);
   const [searchTerm, setSearchTerm] = useState('');
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [currentCustomer, setCurrentCustomer] = useState<Partial<Customer>>({});
   const [isEditing, setIsEditing] = useState(false);

   const filteredCustomers = customers.filter(customer =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase())
   );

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
   };

   const handleDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if (window.confirm('Are you sure you want to delete this customer?')) {
         setCustomers(customers.filter(c => c.id !== id));
      }
   };

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (isEditing && currentCustomer.id) {
         setCustomers(customers.map(c => c.id === currentCustomer.id ? currentCustomer as Customer : c));
      } else {
         const newCustomer = {
            ...currentCustomer,
            id: Math.random().toString(36).substr(2, 9),
         } as Customer;
         setCustomers([...customers, newCustomer]);
      }
      setIsModalOpen(false);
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
            <div className="flex items-start text-sm text-muted-foreground max-w-[200px]">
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
               <Button variant="ghost" size="icon" onClick={(e) => handleDelete(e, item.id)}>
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
            <CardHeader className="p-0 pb-4">
               <div className="relative max-w-sm">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                     placeholder="Search customers..."
                     className="pl-9 bg-background"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
            </CardHeader>
            <CardContent className="p-0">
               <DataTable
                  data={filteredCustomers}
                  columns={columns}
                  keyExtractor={(item) => item.id}
                  emptyMessage="No customers found."
               />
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
                     onChange={(e) => setCurrentCustomer({ ...currentCustomer, name: e.target.value })}
                     required
                  />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label htmlFor="email">Email</Label>
                     <Input
                        id="email"
                        type="email"
                        value={currentCustomer.email || ''}
                        onChange={(e) => setCurrentCustomer({ ...currentCustomer, email: e.target.value })}
                        required
                     />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="mobile">Mobile</Label>
                     <Input
                        id="mobile"
                        value={currentCustomer.mobile || ''}
                        onChange={(e) => setCurrentCustomer({ ...currentCustomer, mobile: e.target.value })}
                        required
                     />
                  </div>
               </div>
               <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                     id="address"
                     value={currentCustomer.address || ''}
                     onChange={(e) => setCurrentCustomer({ ...currentCustomer, address: e.target.value })}
                     required
                  />
               </div>
               <div className="flex justify-end gap-2 mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                     Cancel
                  </Button>
                  <Button type="submit">
                     {isEditing ? "Save Changes" : "Add Customer"}
                  </Button>
               </div>
            </form>
         </Modal>
      </div>
   );
}
