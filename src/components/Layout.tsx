import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function Layout() {
   const location = useLocation();
   const isLoginPage = location.pathname === '/login';

   if (isLoginPage) {
      return <Outlet />;
   }

   return (
      <div className="flex h-screen bg-background overflow-hidden transition-colors">
         <Sidebar />
         <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
               <div className="mx-auto max-w-7xl animate-in fade-in duration-500">
                  <Outlet />
               </div>
            </main>
         </div>
      </div>
   );
}
