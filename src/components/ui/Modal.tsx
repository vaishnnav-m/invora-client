import * as React from "react";
import { X } from "lucide-react";
import { Button } from "./Button";

interface ModalProps {
   isOpen: boolean;
   onClose: () => void;
   title: string;
   description?: string;
   children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, description, children }: ModalProps) {
   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
         <div className="fixed inset-0" onClick={onClose} />
         <div className="relative z-50 w-full max-w-lg rounded-lg border border-border bg-background p-6 shadow-lg animate-in fade-in zoom-in-95 duration-200 mx-4">
            <div className="flex flex-col space-y-1.5 text-center sm:text-left">
               <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold leading-none tracking-tight">
                     {title}
                  </h2>
                  <Button
                     variant="ghost"
                     size="icon"
                     className="h-8 w-8 rounded-full"
                     onClick={onClose}
                  >
                     <X className="h-4 w-4" />
                     <span className="sr-only">Close</span>
                  </Button>
               </div>
               {description && (
                  <p className="text-sm text-muted-foreground">
                     {description}
                  </p>
               )}
            </div>
            <div className="mt-4">{children}</div>
         </div>
      </div>
   );
}
