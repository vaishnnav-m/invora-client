import { Bell, Sun, Moon } from 'lucide-react';
import { Button } from './ui/Button';
import { useTheme } from './ThemeProvider';
import { UserButton } from '@clerk/clerk-react';

export function Header() {
   const { theme, setTheme } = useTheme();
   return (
      <header className="h-16 border-b border-border bg-background px-6 flex items-center justify-end sticky top-0 z-30 transition-colors">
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
            <UserButton />
         </div>
      </header>
   );
}
