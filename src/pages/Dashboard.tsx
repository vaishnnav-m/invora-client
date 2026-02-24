import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
   DollarSign,
   Users,
   TrendingUp,
   Download,
   AlertTriangle,
   ShoppingBag,
   BarChart3,
   Printer,
   FileSpreadsheet,
   FileText,
   Mail,
   File as FilePdf,
   ChevronRight,
   Package
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { useDashboard, useSendReportEmail } from '../hooks/useDashboard';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { useCustomers } from '../hooks/useCostomer';
import { useSales } from '../hooks/useSales';
import type { RecentSale, LowStockItem } from '../api/dashboard';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
   Area,
   Line,
   ComposedChart,
   Legend
} from 'recharts';

export default function Dashboard() {
   const { data: apiResponse, isLoading, error } = useDashboard();
   const { mutate: sendEmail, isPending: isSendingEmail } = useSendReportEmail();
   const dashboardData = apiResponse?.data;
   const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
   const [selectedCustomerId, setSelectedCustomerId] = useState('');
   const [customerSearch, setCustomerSearch] = useState('');
   const { data: customerData } = useCustomers(1, 100, customerSearch);
   const customers = customerData?.customers || [];
   const { data: ledgerData, isLoading: isLoadingLedger } = useSales(1, 100, selectedCustomerId);
   const ledgerTransactions = ledgerData?.sales || [];

   const handlePrint = () => {
      window.print();
   };

   const handleExportExcel = () => {
      if (!dashboardData) return;

      const wb = XLSX.utils.book_new();

      // Summary Sheet
      const summaryData = [
         ['Metric', 'Value'],
         ['Total Revenue', dashboardData.salesSummary.totalRevenue],
         ['Total Sales', dashboardData.salesCount],
         ['Total Items Sold', dashboardData.salesSummary.totalItemsSold],
         ['Active Customers', dashboardData.activeCustomers],
      ];
      const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

      // Recent Sales Sheet
      const salesData = dashboardData.recentSales.map(sale => ({
         Customer: sale.customerName,
         Item: sale.itemName,
         Amount: sale.amount,
         Date: new Date(sale.date).toLocaleDateString(),
         Status: sale.status
      }));
      const wsSales = XLSX.utils.json_to_sheet(salesData);
      XLSX.utils.book_append_sheet(wb, wsSales, "Recent Sales");

      XLSX.writeFile(wb, `InVora_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
   };

   const handleExportPdf = () => {
      if (!dashboardData) return;

      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text("InVora Business Report", 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

      // Summary
      autoTable(doc, {
         startY: 40,
         head: [['Metric', 'Value']],
         body: [
            ['Total Revenue', `₹${dashboardData.salesSummary.totalRevenue.toLocaleString()}`],
            ['Total Sales', dashboardData.salesCount.toString()],
            ['Total Items Sold', dashboardData.salesSummary.totalItemsSold.toString()],
            ['Active Customers', dashboardData.activeCustomers.toString()],
         ],
      });

      // Recent Sales
      const finalY = (doc as any).lastAutoTable.finalY + 10;
      doc.text("Recent Sales Records", 14, finalY);
      autoTable(doc, {
         startY: finalY + 5,
         head: [['Customer', 'Item', 'Amount', 'Date']],
         body: dashboardData.recentSales.map(sale => [
            sale.customerName,
            sale.itemName,
            `₹${sale.amount.toLocaleString()}`,
            new Date(sale.date).toLocaleDateString()
         ]),
      });

      doc.save(`InVora_Report_${new Date().toISOString().split('T')[0]}.pdf`);
   };

   const handleEmailReport = () => {
      sendEmail(undefined, {
         onSuccess: () => {
            toast.success('Email sent successfully!');
         },
         onError: (error) => {
            console.error('Failed to send email:', error);
            toast.error('Failed to send email report. Please try again.');
         }
      });
   };


   const salesColumns: Column<RecentSale>[] = [
      {
         header: "Customer",
         accessorKey: "customerName",
         className: "font-medium"
      },
      {
         header: "Item",
         accessorKey: "itemName",
      },
      {
         header: "Amount",
         className: "text-right",
         cell: (item) => `₹${item.amount.toLocaleString()}`
      },
      {
         header: "Date",
         className: "text-right text-muted-foreground",
         cell: (item) => new Date(item.date).toLocaleDateString()
      }
   ];

   const inventoryColumns: Column<LowStockItem>[] = [
      {
         header: "Item",
         accessorKey: "name",
         className: "font-medium"
      },
      {
         header: "Category",
         accessorKey: "category",
      },
      {
         header: "Stock",
         accessorKey: "quantity",
         className: "text-right",
         cell: (item) => (
            <span className="text-destructive font-medium">
               {item.quantity}
            </span>
         )
      }
   ];

   if (isLoading) {
      return (
         <div className="flex h-[60vh] items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
         </div>
      );
   }

   if (error || !dashboardData) {
      return (
         <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
            <AlertTriangle className="h-12 w-12 text-destructive" />
            <h2 className="text-xl font-semibold">Failed to load dashboard data</h2>
            <Button onClick={() => window.location.reload()}>Retry</Button>
         </div>
      );
   }

   const stats = [
      {
         title: "Total Revenue",
         value: `₹${dashboardData.salesSummary.totalRevenue.toLocaleString()}`,
         icon: DollarSign,
         color: "text-green-600",
         bgColor: "bg-green-100",
      },
      {
         title: "Total Sales",
         value: dashboardData.salesCount.toString(),
         icon: TrendingUp,
         color: "text-orange-600",
         bgColor: "bg-orange-100",
      },
      {
         title: "Items Sold",
         value: dashboardData.salesSummary.totalItemsSold.toString(),
         icon: ShoppingBag,
         color: "text-indigo-600",
         bgColor: "bg-indigo-100",
      },
      {
         title: "Active Customers",
         value: dashboardData.activeCustomers.toString(),
         icon: Users,
         color: "text-blue-600",
         bgColor: "bg-blue-100",
      },
   ];

   return (
      <div className="space-y-6 pb-8">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
               <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
               <p className="text-muted-foreground mt-1">
                  Overview of your business performance and inventory.
               </p>
            </div>
            <div className="flex gap-2">
               <Button onClick={handlePrint} variant="outline" className="shadow-sm">
                  <Printer className="mr-2 h-4 w-4" /> Print
               </Button>
               <Button onClick={handleExportPdf} variant="outline" className="shadow-sm">
                  <Download className="mr-2 h-4 w-4" /> Download PDF
               </Button>
            </div>
         </div>

         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
               <Card key={index} className="border-slate-200 shadow-sm transition-all hover:shadow-md">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                     <CardTitle className="text-sm font-medium text-muted-foreground">
                        {stat.title}
                     </CardTitle>
                     <div className={cn("p-2 rounded-full", stat.bgColor)}>
                        <stat.icon className={cn("h-4 w-4", stat.color)} />
                     </div>
                  </CardHeader>
                  <CardContent>
                     <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  </CardContent>
               </Card>
            ))}
         </div>

         <div className="grid gap-6 lg:grid-cols-2">
            <Card className="shadow-sm border-slate-200">
               <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                     <FileText className="h-5 w-5 text-indigo-600" />
                     Quick Reports
                  </CardTitle>
                  <CardDescription>Generate and view business insights</CardDescription>
               </CardHeader>
               <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     <Button variant="outline" className="justify-start h-auto py-3 px-4 border-slate-200 hover:bg-slate-50 hover:text-indigo-600 group" onClick={() => window.location.href = '/sales'}>
                        <div className="flex items-center w-full">
                           <TrendingUp className="mr-3 h-5 w-5 text-slate-400 group-hover:text-indigo-600" />
                           <div className="text-left">
                              <div className="font-semibold text-sm">Sales Report</div>
                              <div className="text-xs text-muted-foreground">Detailed sales analytics</div>
                           </div>
                        </div>
                     </Button>
                     <Button variant="outline" className="justify-start h-auto py-3 px-4 border-slate-200 hover:bg-slate-50 hover:text-indigo-600 group" onClick={() => window.location.href = '/inventory'}>
                        <div className="flex items-center w-full">
                           <Package className="mr-3 h-5 w-5 text-slate-400 group-hover:text-indigo-600" />
                           <div className="text-left">
                              <div className="font-semibold text-sm">Items Reports</div>
                              <div className="text-xs text-muted-foreground">Inventory status overview</div>
                           </div>
                        </div>
                     </Button>
                     <Button variant="outline" className="justify-start h-auto py-3 px-4 border-slate-200 hover:bg-slate-50 hover:text-indigo-600 group col-span-1 sm:col-span-2" onClick={() => setIsLedgerModalOpen(true)}>
                        <div className="flex items-center w-full">
                           <Users className="mr-3 h-5 w-5 text-slate-400 group-hover:text-indigo-600" />
                           <div className="text-left">
                              <div className="font-semibold text-sm">Customer Ledger</div>
                              <div className="text-xs text-muted-foreground">All transactions related to the customer</div>
                           </div>
                           <ChevronRight className="ml-auto h-4 w-4 text-slate-300" />
                        </div>
                     </Button>
                  </div>
               </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200">
               <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                     <Download className="h-5 w-5 text-green-600" />
                     Data Export
                  </CardTitle>
                  <CardDescription>Export dashboard data to various formats</CardDescription>
               </CardHeader>
               <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                     <Button onClick={handlePrint} variant="outline" className="justify-start h-12 border-slate-200 hover:bg-slate-50">
                        <Printer className="mr-3 h-4 w-4 text-slate-500" /> Print
                     </Button>
                     <Button onClick={handleExportExcel} variant="outline" className="justify-start h-12 border-slate-200 hover:bg-slate-50">
                        <FileSpreadsheet className="mr-3 h-4 w-4 text-green-600" /> Excel
                     </Button>
                     <Button onClick={handleExportPdf} variant="outline" className="justify-start h-12 border-slate-200 hover:bg-slate-50">
                        <FilePdf className="mr-3 h-4 w-4 text-red-500" /> PDF
                     </Button>
                     <Button onClick={handleEmailReport} disabled={isSendingEmail} variant="outline" className="justify-start h-12 border-slate-200 hover:bg-slate-50">
                        {isSendingEmail ? (
                           <div className="mr-3 h-4 w-4 animate-spin rounded-full border-b-2 border-orange-500"></div>
                        ) : (
                           <Mail className="mr-3 h-4 w-4 text-orange-500" />
                        )}
                        {isSendingEmail ? 'Sending...' : 'Email'}
                     </Button>
                  </div>
               </CardContent>
            </Card>
         </div>

         <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 shadow-sm">
               <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                     <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-indigo-600" />
                        Sales Overview
                     </CardTitle>
                     <CardDescription>Revenue and sales trends for the last 7 days</CardDescription>
                  </div>
               </CardHeader>
               <CardContent className="h-[350px] pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                     <ComposedChart data={dashboardData.salesOverview}>
                        <defs>
                           <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                           </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis
                           dataKey="date"
                           stroke="#64748b"
                           fontSize={12}
                           tickLine={false}
                           axisLine={false}
                           tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { weekday: 'short' })}
                        />
                        <YAxis
                           yAxisId="left"
                           stroke="#4f46e5"
                           fontSize={12}
                           tickLine={false}
                           axisLine={false}
                           tickFormatter={(value) => `₹${value}`}
                           label={{ value: "", angle: -90, position: 'insideLeft', offset: 10, fill: '#4f46e5', fontSize: 12 }}
                        />
                        <YAxis
                           yAxisId="right"
                           orientation="right"
                           stroke="#10b981"
                           fontSize={12}
                           tickLine={false}
                           axisLine={false}
                           label={{ value: '', angle: 90, position: 'insideRight', offset: 10, fill: '#10b981', fontSize: 12 }}
                        />
                        <Tooltip
                           contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', padding: '12px' }}
                           labelFormatter={(label) => new Date(label).toLocaleDateString(undefined, { dateStyle: 'full' })}
                        />
                        <Legend verticalAlign="top" height={36} iconType="circle" />
                        <Area
                           yAxisId="left"
                           type="monotone"
                           dataKey="revenue"
                           stroke="#4f46e5"
                           strokeWidth={2}
                           fillOpacity={1}
                           fill="url(#colorRevenue)"
                           name="Revenue (₹)"
                           animationDuration={1500}
                        />
                        <Line
                           yAxisId="right"
                           type="monotone"
                           dataKey="sales"
                           stroke="#10b981"
                           strokeWidth={3}
                           dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                           activeDot={{ r: 6, strokeWidth: 0 }}
                           name="Sales Count"
                           animationDuration={1500}
                        />
                     </ComposedChart>
                  </ResponsiveContainer>
               </CardContent>
            </Card>

            <Card className="shadow-sm">
               <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                     <AlertTriangle className="h-5 w-5 text-destructive" />
                     Low Stock Alert
                  </CardTitle>
                  <CardDescription>Items needing replenishment</CardDescription>
               </CardHeader>
               <CardContent className="px-0">
                  <DataTable
                     data={dashboardData.lowStockAlert}
                     columns={inventoryColumns}
                     keyExtractor={(item) => item.id}
                     emptyMessage="All items are well stocked"
                  />
               </CardContent>
            </Card>
         </div>

         <Card className="shadow-sm">
            <CardHeader>
               <CardTitle>Recent Sales</CardTitle>
               <CardDescription>Latest transactions from customers</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
               <DataTable
                  data={dashboardData.recentSales}
                  columns={salesColumns}
                  keyExtractor={(item) => item.id}
                  emptyMessage="No recent sales found"
               />
            </CardContent>
         </Card>

         <Modal
            isOpen={isLedgerModalOpen}
            onClose={() => setIsLedgerModalOpen(false)}
            title="Customer Ledger"
         >
            <div className="space-y-4">
               <div>
                  <label className="text-sm font-medium mb-1 block text-foreground tracking-tight">Select Customer</label>
                  <SearchableSelect
                     options={customers}
                     value={selectedCustomerId}
                     onSelect={(c) => setSelectedCustomerId(c.id)}
                     getLabel={(c) => c.name}
                     getValue={(c) => c.id}
                     onSearchChange={setCustomerSearch}
                     searchValue={customerSearch}
                     placeholder="Search for a customer..."
                  />
               </div>

               {selectedCustomerId ? (
                  <div className="border border-slate-100 rounded-lg p-4 bg-slate-50/50">
                     <div className="text-sm font-medium text-slate-500 mb-2">Transaction History</div>
                     {isLoadingLedger ? (
                        <div className="flex justify-center py-8">
                           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                     ) : ledgerTransactions.length > 0 ? (
                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                           {ledgerTransactions.map((tx) => (
                              <div key={tx.id} className="flex justify-between items-center p-2 rounded bg-white border border-slate-100 text-sm shadow-sm">
                                 <div>
                                    <div className="font-medium text-slate-700">{tx.itemName}</div>
                                    <div className="text-xs text-slate-400">{new Date(tx.date).toLocaleDateString()}</div>
                                 </div>
                                 <div className="text-right">
                                    <div className="font-bold text-indigo-600">₹{tx.total.toLocaleString()}</div>
                                    <div className="text-[10px] text-slate-400">Qty: {tx.quantity}</div>
                                 </div>
                              </div>
                           ))}
                           <div className="pt-2 border-t border-slate-200 mt-2 flex justify-between items-center px-1">
                              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Value</span>
                              <span className="text-sm font-bold text-slate-900">
                                 ₹{ledgerTransactions.reduce((acc, curr) => acc + curr.total, 0).toLocaleString()}
                              </span>
                           </div>
                        </div>
                     ) : (
                        <div className="text-center py-8">
                           <p className="text-sm text-slate-400">
                              No transactions found for this customer.
                           </p>
                        </div>
                     )}
                  </div>
               ) : (
                  <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-100 rounded-lg bg-slate-50/30">
                     <Users className="h-12 w-12 mx-auto mb-2 opacity-20" />
                     <p className="text-sm">Select a customer to view their complete transaction history</p>
                  </div>
               )}

               <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setIsLedgerModalOpen(false)}>Close</Button>
                  <Button disabled={!selectedCustomerId} onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700">
                     <Printer className="mr-2 h-4 w-4" /> Print Ledger
                  </Button>
               </div>
            </div>
         </Modal>
      </div>
   );
}
