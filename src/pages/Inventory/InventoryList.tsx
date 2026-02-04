import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Filter } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Label } from '../../components/ui/Label';
import { inventoryData } from '../../data/dummyData';
import type { InventoryItem } from '../../types';

export default function InventoryList() {
   const [items, setItems] = useState<InventoryItem[]>(inventoryData);
   const [searchTerm, setSearchTerm] = useState('');
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [currentItem, setCurrentItem] = useState<Partial<InventoryItem>>({});
   const [isEditing, setIsEditing] = useState(false);

   const filteredItems = items.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
   );

   const handleOpenModal = (item?: InventoryItem) => {
      if (item) {
         setCurrentItem(item);
         setIsEditing(true);
      } else {
         setCurrentItem({
            name: '',
            category: '',
            quantity: 0,
            price: 0,
            description: ''
         });
         setIsEditing(false);
      }
      setIsModalOpen(true);
   };

   const handleDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if (window.confirm('Are you sure you want to delete this item?')) {
         setItems(items.filter(item => item.id !== id));
      }
   };

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (isEditing && currentItem.id) {
         setItems(items.map(item => item.id === currentItem.id ? currentItem as InventoryItem : item));
      } else {
         const newItem = {
            ...currentItem,
            id: Math.random().toString(36).substr(2, 9),
         } as InventoryItem;
         setItems([...items, newItem]);
      }
      setIsModalOpen(false);
   };

   const columns: Column<InventoryItem>[] = [
      {
         header: "Item Name",
         cell: (item) => (
            <div>
               <div className="font-medium text-foreground">{item.name}</div>
               <div className="text-xs text-muted-foreground hidden sm:block">{item.description}</div>
            </div>
         )
      },
      {
         header: "Category",
         cell: (item) => (
            <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
               {item.category}
            </span>
         )
      },
      {
         header: "Price",
         className: "text-right",
         cell: (item) => <div className="text-foreground">${item.price.toFixed(2)}</div>
      },
      {
         header: "Quantity",
         className: "text-right",
         cell: (item) => (
            <span className={item.quantity < 10 ? 'text-destructive font-medium' : 'text-foreground'}>
               {item.quantity}
            </span>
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
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Inventory</h1>
            <Button onClick={() => handleOpenModal()}>
               <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
         </div>

         <Card className="border-0 bg-transparent ring-0 shadow-none">
            <CardHeader className="p-0 pb-4">
               <div className="flex items-center gap-4">
                  <div className="relative flex-1 max-w-sm">
                     <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                     <Input
                        placeholder="Search items..."
                        className="pl-9 bg-background"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                     />
                  </div>
                  <Button variant="outline" size="icon" className="bg-background">
                     <Filter className="h-4 w-4" />
                  </Button>
               </div>
            </CardHeader>
            <CardContent className="p-0">
               <DataTable
                  data={filteredItems}
                  columns={columns}
                  keyExtractor={(item) => item.id}
                  emptyMessage="No inventory items found."
               />
            </CardContent>
         </Card>

         <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={isEditing ? "Edit Item" : "Add New Item"}
            description={isEditing ? "Update item details." : "Add a new item to your inventory."}
         >
            <form onSubmit={handleSubmit} className="space-y-4">
               <div className="space-y-2">
                  <Label htmlFor="name">Item Name</Label>
                  <Input
                     id="name"
                     value={currentItem.name || ''}
                     onChange={(e) => setCurrentItem({ ...currentItem, name: e.target.value })}
                     required
                  />
               </div>
               <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                     id="category"
                     value={currentItem.category || ''}
                     onChange={(e) => setCurrentItem({ ...currentItem, category: e.target.value })}
                     required
                  />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label htmlFor="price">Price ($)</Label>
                     <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={currentItem.price || ''}
                        onChange={(e) => setCurrentItem({ ...currentItem, price: parseFloat(e.target.value) })}
                        required
                     />
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="quantity">Quantity</Label>
                     <Input
                        id="quantity"
                        type="number"
                        min="0"
                        value={currentItem.quantity || ''}
                        onChange={(e) => setCurrentItem({ ...currentItem, quantity: parseInt(e.target.value) })}
                        required
                     />
                  </div>
               </div>
               <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                     id="description"
                     value={currentItem.description || ''}
                     onChange={(e) => setCurrentItem({ ...currentItem, description: e.target.value })}
                  />
               </div>
               <div className="flex justify-end gap-2 mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                     Cancel
                  </Button>
                  <Button type="submit">
                     {isEditing ? "Save Changes" : "Add Item"}
                  </Button>
               </div>
            </form>
         </Modal>
      </div>
   );
}
