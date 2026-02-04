import {
   Table,
   TableBody,
   TableCell,
   TableHead,
   TableHeader,
   TableRow,
} from "./Table";
import { cn } from "../../lib/utils";

export interface Column<T> {
   header: string;
   accessorKey?: keyof T;
   cell?: (item: T) => React.ReactNode;
   className?: string;
}

interface DataTableProps<T> {
   data: T[];
   columns: Column<T>[];
   keyExtractor: (item: T) => string;
   emptyMessage?: string;
   onRowClick?: (item: T) => void;
   isLoading?: boolean;
}

export function DataTable<T>({
   data,
   columns,
   keyExtractor,
   emptyMessage = "No data available",
   onRowClick,
   isLoading
}: DataTableProps<T>) {

   if (isLoading) {
      return (
         <div className="w-full h-32 flex items-center justify-center border rounded-md border-slate-200">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
         </div>
      );
   }

   return (
      <div className="rounded-md ring-1 ring-border overflow-hidden bg-background">
         <Table>
            <TableHeader>
               <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border">
                  {columns.map((column, index) => (
                     <TableHead
                        key={index}
                        className={cn("h-10 text-xs uppercase tracking-wider font-semibold text-muted-foreground", column.className)}
                     >
                        {column.header}
                     </TableHead>
                  ))}
               </TableRow>
            </TableHeader>
            <TableBody>
               {data.length === 0 ? (
                  <TableRow>
                     <TableCell
                        colSpan={columns.length}
                        className="h-24 text-center text-muted-foreground"
                     >
                        {emptyMessage}
                     </TableCell>
                  </TableRow>
               ) : (
                  data.map((item) => (
                     <TableRow
                        key={keyExtractor(item)}
                        onClick={() => onRowClick && onRowClick(item)}
                        className={cn(
                           "border-b border-border last:border-0",
                           onRowClick && "cursor-pointer hover:bg-muted/50 transition-colors"
                        )}
                     >
                        {columns.map((column, index) => (
                           <TableCell key={index} className={cn("py-3", column.className)}>
                              {column.cell
                                 ? column.cell(item)
                                 : column.accessorKey
                                    ? (item[column.accessorKey] as React.ReactNode)
                                    : null}
                           </TableCell>
                        ))}
                     </TableRow>
                  ))
               )}
            </TableBody>
         </Table>
      </div>
   );
}
