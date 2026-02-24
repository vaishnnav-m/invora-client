import type { AxiosInstance } from 'axios';
import type { ApiResponse } from '../types';

export interface SalesSummary {
   totalRevenue: number;
   totalSales: number;
   totalItemsSold: number;
}

export interface LowStockItem {
   id: string;
   name: string;
   quantity: number;
   price: number;
   category: string;
}

export interface RecentSale {
   id: string;
   customerName: string;
   itemName: string;
   amount: number;
   date: string;
   status: string;
}

export interface SalesOverview {
   date: string;
   sales: number;
   revenue: number;
}

export interface DashboardData {
   salesSummary: SalesSummary;
   lowStockAlert: LowStockItem[];
   salesOverview: SalesOverview[];
   recentSales: RecentSale[];
   activeCustomers: number;
   totalInventory: number;
   salesCount: number;
}

export const getDashboardData = async (api: AxiosInstance) => {
   const response = await api.get<ApiResponse<DashboardData>>('/dashboard/stats');
   return response.data;
};

export const sendDashboardReportEmail = async (api: AxiosInstance) => {
   const response = await api.post<ApiResponse<void>>('/dashboard/send-report');
   return response.data;
};
