import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import Dashboard from '../pages/Dashboard';
import InventoryList from '../pages/Inventory/InventoryList';
import CustomerList from '../pages/Customers/CustomerList';
import SalesList from '../pages/Sales/SalesList';
import Reports from '../pages/Reports/Reports';
import { ProtectedRoutes } from '../components/ProtectedRoutes';
import { SignIn } from '@clerk/clerk-react';

export default function AppRoutes() {
   return (
      <Routes>
         <Route path="/login" element={<SignIn />} />
         <Route element={<ProtectedRoutes><Layout /></ProtectedRoutes>}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<InventoryList />} />
            <Route path="/customers" element={<CustomerList />} />
            <Route path="/sales" element={<SalesList />} />
            <Route path="/reports" element={<Reports />} />
         </Route>
         <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
   );
}
