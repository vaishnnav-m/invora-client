import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Download, Printer, FileText, Mail } from 'lucide-react';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { salesData, inventoryData } from '../../data/dummyData';
import type { Sale, InventoryItem } from '../../types';

export default function Reports() {
   const handleExport = (type: string) => {
      alert(`Feature coming soon: Export to ${type}`);
   };

   const salesColumns: Column<Sale>[] = [
      {
         header: "Item",
         accessorKey: "itemName",
         className: "font-medium"
      },
      {
         header: "Qty",
         accessorKey: "quantity",
         className: "text-right"
      },
      {
         header: "Revenue",
         className: "text-right",
         cell: (item) => `$${item.total}`
      }
   ];

   const inventoryColumns: Column<InventoryItem>[] = [
      {
         header: "Item",
         accessorKey: "name",
         className: "font-medium"
      },
      {
         header: "Stock",
         accessorKey: "quantity",
         className: "text-right"
      },
      {
         header: "Status",
         className: "text-right",
         cell: (item) => (
            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${item.quantity < 20 ? 'bg-destructive/10 text-destructive' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'}`}>
               {item.quantity < 20 ? 'Low' : 'OK'}
            </span>
         )
      }
   ];

   const recentSales = salesData.slice(0, 5);
   const lowStockItems = inventoryData.slice(0, 5);

   return (
      <div className="space-y-6">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports</h1>
            <div className="flex flex-wrap gap-2">
               <Button variant="outline" size="sm" onClick={() => handleExport('PDF')}>
                  <FileText className="mr-2 h-4 w-4" /> PDF
               </Button>
               <Button variant="outline" size="sm" onClick={() => handleExport('Excel')}>
                  <Download className="mr-2 h-4 w-4" /> Excel
               </Button>
               <Button variant="outline" size="sm" onClick={() => handleExport('Print')}>
                  <Printer className="mr-2 h-4 w-4" /> Print
               </Button>
               <Button variant="outline" size="sm" onClick={() => handleExport('Email')}>
                  <Mail className="mr-2 h-4 w-4" /> Email
               </Button>
            </div>
         </div>

         <div className="grid gap-6 md:grid-cols-2">
            <Card className="shadow-sm">
               <CardHeader>
                  <CardTitle>Sales Summary</CardTitle>
                  <CardDescription>Recent transaction breakdown</CardDescription>
               </CardHeader>
               <CardContent className="p-0">
                  <DataTable
                     data={recentSales}
                     columns={salesColumns}
                     keyExtractor={(item) => item.id}
                  />
               </CardContent>
            </Card>

            <Card className="shadow-sm">
               <CardHeader>
                  <CardTitle>Low Stock Alert</CardTitle>
                  <CardDescription>Items running low on inventory</CardDescription>
               </CardHeader>
               <CardContent className="p-0">
                  <DataTable
                     data={lowStockItems}
                     columns={inventoryColumns}
                     keyExtractor={(item) => item.id}
                  />
               </CardContent>
            </Card>
         </div>

         <Card className="shadow-sm">
            <CardHeader>
               <CardTitle>Customer Ledger Example</CardTitle>
               <CardDescription>Transaction history for tracked customers</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="h-32 bg-muted/50 border border-dashed border-border rounded-md flex items-center justify-center text-muted-foreground">
                  Select a customer to view ledger (Placeholder)
               </div>
            </CardContent>
         </Card>
      </div>
   );
}
