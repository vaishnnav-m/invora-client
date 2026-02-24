import * as React from "react";
import { Search, Loader2, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Input } from "./Input";

interface SearchableSelectProps<T> {
   value: string;
   onSelect: (item: T) => void;
   options: T[];
   getLabel: (item: T) => string;
   getValue: (item: T) => string;
   onSearchChange: (value: string) => void;
   searchValue: string;
   placeholder?: string;
   isLoading?: boolean;
   error?: boolean;
   disabled?: boolean;
   className?: string;
}

export function SearchableSelect<T>({
   value,
   onSelect,
   options,
   getLabel,
   getValue,
   onSearchChange,
   searchValue,
   placeholder = "Search...",
   isLoading = false,
   error = false,
   disabled = false,
   className,
}: SearchableSelectProps<T>) {
   const [isOpen, setIsOpen] = React.useState(false);
   const containerRef = React.useRef<HTMLDivElement>(null);

   const selectedItem = React.useMemo(
      () => options.find((opt) => getValue(opt) === value),
      [options, getValue, value]
   );

   React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
         if (
            containerRef.current &&
            !containerRef.current.contains(event.target as Node)
         ) {
            setIsOpen(false);
         }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
   }, []);

   return (
      <div className={cn("relative w-full", className)} ref={containerRef}>
         <div className="relative">
            <Input
               type="text"
               placeholder={placeholder}
               value={isOpen ? searchValue : selectedItem ? getLabel(selectedItem) : ""}
               onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (!isOpen) setIsOpen(true);
               }}
               onFocus={() => setIsOpen(true)}
               disabled={disabled}
               className={cn(
                  "pr-9",
                  error && "border-destructive focus-visible:ring-destructive",
                  !isOpen && selectedItem && "bg-muted/30 font-medium"
               )}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
               {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
               ) : isOpen && searchValue ? (
                  <button
                     type="button"
                     onClick={() => onSearchChange("")}
                     className="p-0.5 hover:bg-muted rounded-full"
                  >
                     <X className="h-3 w-3 text-muted-foreground" />
                  </button>
               ) : (
                  <Search className="h-4 w-4 text-muted-foreground" />
               )}
            </div>
         </div>

         {isOpen && (
            <div className="absolute z-50 w-full mt-1 max-height-60 overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95">
               <div className="p-1">
                  {options.length === 0 ? (
                     <div className="px-2 py-4 text-sm text-center text-muted-foreground">
                        {isLoading ? "Loading..." : "No results found."}
                     </div>
                  ) : (
                     options.map((option) => (
                        <button
                           key={getValue(option)}
                           type="button"
                           className={cn(
                              "relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
                              getValue(option) === value && "bg-accent text-accent-foreground"
                           )}
                           onClick={() => {
                              onSelect(option);
                              setIsOpen(false);
                           }}
                        >
                           {getLabel(option)}
                        </button>
                     ))
                  )}
               </div>
            </div>
         )}
      </div>
   );
}
