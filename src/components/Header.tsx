import { Bell, Search, Sun, Moon } from 'lucide-react';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { currentUser } from '../data/dummyData';
import { useTheme } from './ThemeProvider';

export function Header() {
   const { theme, setTheme } = useTheme();
   return (
      <header className="h-16 border-b border-border bg-background px-6 flex items-center justify-between sticky top-0 z-30 transition-colors">
         <div className="flex items-center w-96 pl-12 md:pl-0">
            <div className="relative w-full">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input
                  placeholder="Search..."
                  className="pl-9 bg-muted border-transparent focus:bg-background transition-all"
               />
            </div>
         </div>

         <div className="flex items-center gap-4">
            <Button
               variant="ghost"
               size="icon"
               className="text-slate-500"
               onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
               <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
               <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
               <span className="sr-only">Toggle theme</span>
            </Button>
            <Button variant="ghost" size="icon" className="relative text-muted-foreground">
               <Bell className="h-5 w-5" />
               <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-red-500 rounded-full border-2 border-background" />
            </Button>
            <div className="flex items-center gap-3 pl-4 border-l border-border">
               <div className="text-right hidden md:block">
                  <p className="text-sm font-medium text-foreground">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{currentUser.role}</p>
               </div>
               <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-9 w-9 rounded-full ring-2 ring-muted"
               />
            </div>
         </div>
      </header>
   );
}
