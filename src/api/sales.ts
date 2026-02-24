import type { AxiosInstance } from 'axios';
import type { ApiResponse, Sale } from '../types';

export interface CreateSalesDto {
   date: Date;
   quantity: number;
   total: number;
   payment: string;
   userId: string;
   customerId: string;
   itemId: string;
}

export const createSale = async (api: AxiosInstance, data: CreateSalesDto) => {
   const response = await api.post<ApiResponse<Sale>>('/sales', data);
   return response.data;
};

export const getSales = async (api: AxiosInstance, page = 1, limit = 10, customerId?: string) => {
   const response = await api.get<ApiResponse<Sale[]>>('/sales', {
      params: { page, limit, customerId },
   });
   return {
      sales: response.data.data,
      pagination: response.data.pagination,
   };
};

export const getSale = async (api: AxiosInstance, id: string) => {
   const response = await api.get<ApiResponse<Sale>>(`/sales/${id}`);
   return response.data.data;
};

export const updateSale = async (api: AxiosInstance, id: string, data: Partial<CreateSalesDto>) => {
   const response = await api.put<ApiResponse<Sale>>(`/sales/${id}`, data);
   return response.data.data;
};

export const deleteSale = async (api: AxiosInstance, id: string) => {
   const response = await api.delete<{ message: string }>(`/sales/${id}`);
   return response.data;
};
