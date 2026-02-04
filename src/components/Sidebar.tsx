import { LayoutDashboard, Package, Users, ShoppingCart, BarChart3, LogOut, Menu, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { Button } from './ui/Button';

interface SidebarProps {
   className?: string;
}

export function Sidebar({ className }: SidebarProps) {
   const [isOpen, setIsOpen] = useState(false);

   const toggleSidebar = () => setIsOpen(!isOpen);

   const navItems = [
      { icon: LayoutDashboard, label: 'Dashboard', to: '/' },
      { icon: Package, label: 'Inventory', to: '/inventory' },
      { icon: Users, label: 'Customers', to: '/customers' },
      { icon: ShoppingCart, label: 'Sales', to: '/sales' },
      { icon: BarChart3, label: 'Reports', to: '/reports' },
   ];

   return (
      <>
         {/* Mobile Toggle Button */}
         <Button
            variant="ghost"
            size="icon"
            className="md:hidden fixed top-4 left-4 z-50"
            onClick={toggleSidebar}
         >
            {isOpen ? <X /> : <Menu />}
         </Button>

         {/* Overlay for mobile */}
         {isOpen && (
            <div
               className="fixed inset-0 bg-black/50 z-40 md:hidden"
               onClick={() => setIsOpen(false)}
            />
         )}

         {/* Sidebar Container */}
         <div className={cn(
            "fixed md:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-50 transition-transform duration-200 ease-in-out md:translate-x-0 border-r border-border",
            isOpen ? "translate-x-0" : "-translate-x-full",
            className
         )}>
            <div className="flex flex-col h-full border-r border-slate-800">
               <div className="h-16 flex items-center px-6 border-b border-slate-800">
                  <h1 className="text-xl font-bold bg-linear-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                     Inventory App
                  </h1>
               </div>

               <nav className="flex-1 py-6 px-3 space-y-1">
                  {navItems.map((item) => (
                     <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setIsOpen(false)}
                        className={({ isActive }) => cn(
                           "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                           isActive
                              ? "bg-indigo-600/10 text-indigo-400"
                              : "text-slate-400 hover:text-slate-50 hover:bg-slate-800"
                        )}
                     >
                        <item.icon className="h-5 w-5 mr-3" />
                        {item.label}
                     </NavLink>
                  ))}
               </nav>

               <div className="p-4 border-t border-slate-800">
                  <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-slate-400 hover:text-red-400 transition-colors">
                     <LogOut className="h-5 w-5 mr-3" />
                     Sign Out
                  </button>
               </div>
            </div>
         </div>
      </>
   );
}
