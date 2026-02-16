
import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { Card, CardContent } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { Label } from '../../components/ui/Label';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

import {
   useCreateInventoryItem,
   useInventoryItems,
   useUpdateInventoryItem,
   useDeleteInventoryItem
} from '../../hooks/useInventory';
import {
   Pagination,
   PaginationContent,
   PaginationEllipsis,
   PaginationItem,
   PaginationLink,
   PaginationNext,
   PaginationPrevious,
} from "../../components/ui/Pagination";
import type { CreateInventoryItemData } from '../../api/items';
import type { InventoryItem } from '../../types';


export default function InventoryList() {
   // const [searchTerm, setSearchTerm] = useState('');
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [currentItem, setCurrentItem] = useState<Partial<InventoryItem>>({});
   const [isEditing, setIsEditing] = useState(false);
   const [deleteId, setDeleteId] = useState<string | null>(null);
   const [page, setPage] = useState(1);
   const [limit] = useState(10);

   const { data, isLoading } = useInventoryItems(page, limit); // Pass page and limit
   const { mutate: createItem, isPending: isCreating } = useCreateInventoryItem();
   const { mutate: updateItem, isPending: isUpdating } = useUpdateInventoryItem();
   const { mutate: deleteItem } = useDeleteInventoryItem();

   const items = data?.items || []; // Access items from data object
   const pagination = data?.pagination;

   const safeItems = Array.isArray(items) ? items : [];

   // const filteredItems = safeItems.filter(item =>
   //    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
   //    item.category.toLowerCase().includes(searchTerm.toLowerCase())
   // );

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

   const handleDeleteClick = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setDeleteId(id);
   };

   const handleConfirmDelete = () => {
      if (deleteId) {
         deleteItem(deleteId, {
            onSuccess: () => {
               setDeleteId(null);
            },
            onError: (error) => {
               console.error("Failed to delete item:", error);
            }
         });
      }
   };

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (isEditing && currentItem.id) {
         updateItem({ id: currentItem.id, data: currentItem }, {
            onSuccess: () => {
               setIsModalOpen(false);
            },
            onError: (error) => {
               console.error("Failed to update item:", error);
            }
         });
      } else {
         createItem(currentItem as CreateInventoryItemData, {
            onSuccess: () => {
               setIsModalOpen(false);
            },
            onError: (error) => {
               console.error("Failed to create item:", error);
            }
         });
      }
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
         cell: (item) => <div className="text-foreground">₹{item.price.toFixed(2)}</div>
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
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Inventory</h1>
            <Button onClick={() => handleOpenModal()}>
               <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
         </div>

         <Card className="border-0 bg-transparent ring-0 shadow-none">
            {/* <CardHeader className="p-0 pb-4">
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
            </CardHeader> */}
            <CardContent className="p-0">
               {isLoading ? (
                  <div className="p-8 text-center text-muted-foreground">Loading inventory...</div>
               ) : (
                  <>
                     <DataTable
                        data={safeItems}
                        columns={columns}
                        keyExtractor={(item) => item.id}
                        emptyMessage="No inventory items found."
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
                  <Button type="submit" disabled={isCreating || isUpdating}>
                     {isCreating || isUpdating ? "Saving..." : (isEditing ? "Save Changes" : "Add Item")}
                  </Button>
               </div>
            </form>
         </Modal>

         <ConfirmModal
            isOpen={!!deleteId}
            onClose={() => setDeleteId(null)}
            onConfirm={handleConfirmDelete}
            title="Delete Item"
            description="Are you sure you want to delete this item? This action cannot be undone."
            confirmText="Delete"
            variant="destructive"
         />
      </div>
   );
}
