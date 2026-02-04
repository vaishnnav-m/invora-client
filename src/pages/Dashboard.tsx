import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { inventoryData, customersData, salesData } from '../data/dummyData';
import { DollarSign, Users, Package, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils'; // corrected import path if necessary, but actually standard Button/etc use relative paths correctly? Wait, Dashboard is in src/pages/Dashboard.tsx, so imports should be '../components/...'
// Wait, utils is in src/lib/utils.ts, so from src/pages/Dashboard.tsx it is '../lib/utils'

export default function Dashboard() {
   const totalRevenue = salesData.reduce((acc, curr) => acc + curr.total, 0);
   const totalItems = inventoryData.reduce((acc, curr) => acc + curr.quantity, 0);

   const stats = [
      {
         title: "Total Revenue",
         value: `$${totalRevenue.toLocaleString()}`,
         description: "+20.1% from last month",
         icon: DollarSign,
         color: "text-green-600",
         bgColor: "bg-green-100",
      },
      {
         title: "Active Customers",
         value: customersData.length.toString(),
         description: "+180.1% from last month",
         icon: Users,
         color: "text-blue-600",
         bgColor: "bg-blue-100",
      },
      {
         title: "Total Inventory",
         value: totalItems.toString(),
         description: "+19% from last month",
         icon: Package,
         color: "text-indigo-600",
         bgColor: "bg-indigo-100",
      },
      {
         title: "Sales Count",
         value: salesData.length.toString(),
         description: "+201 since last hour",
         icon: TrendingUp,
         color: "text-orange-600",
         bgColor: "bg-orange-100",
      },
   ];

   return (
      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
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
                     <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                  </CardContent>
               </Card>
            ))}
         </div>

         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4 border-slate-200 shadow-sm">
               <CardHeader>
                  <CardTitle>Overview</CardTitle>
               </CardHeader>
               <CardContent className="pl-2">
                  <div className="h-[300px] flex items-center justify-center bg-muted/50 text-muted-foreground rounded-md border border-dashed border-border">
                     Chart Placeholder (Recharts or similar would go here)
                  </div>
               </CardContent>
            </Card>
            <Card className="col-span-3 border-slate-200 shadow-sm">
               <CardHeader>
                  <CardTitle>Recent Sales</CardTitle>
                  <CardContent>
                     <div className="space-y-8 mt-4">
                        {salesData.map((sale) => (
                           <div key={sale.id} className="flex items-center">
                              <div className="space-y-1">
                                 <p className="text-sm font-medium leading-none">{sale.customerName}</p>
                                 <p className="text-sm text-muted-foreground">{sale.itemName}</p>
                              </div>
                              <div className="ml-auto font-medium text-foreground">+${sale.total}</div>
                           </div>
                        ))}
                     </div>
                  </CardContent>
               </CardHeader>
            </Card>
         </div>
      </div>
   );
}
