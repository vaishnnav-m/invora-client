
import { Modal } from "./Modal";
import { Button } from "./Button";

interface ConfirmModalProps {
   isOpen: boolean;
   onClose: () => void;
   onConfirm: () => void;
   title: string;
   description: string;
   confirmText?: string;
   cancelText?: string;
   variant?: 'default' | 'destructive';
   isLoading?: boolean;
}

export function ConfirmModal({
   isOpen,
   onClose,
   onConfirm,
   title,
   description,
   confirmText = "Confirm",
   cancelText = "Cancel",
   variant = "default",
   isLoading = false,
}: ConfirmModalProps) {
   return (
      <Modal
         isOpen={isOpen}
         onClose={onClose}
         title={title}
         description={description}
      >
         <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
               {cancelText}
            </Button>
            <Button
               variant={variant === 'destructive' ? 'destructive' : 'default'}
               onClick={onConfirm}
               disabled={isLoading}
            >
               {isLoading ? "Processing..." : confirmText}
            </Button>
         </div>
      </Modal>
   );
}
