import type { AxiosInstance } from 'axios';
import type { ApiResponse, InventoryItem } from '../types';

export type CreateInventoryItemData = Omit<InventoryItem, 'id'>;

export const createInventoryItem = async (api: AxiosInstance, data: CreateInventoryItemData) => {
   const response = await api.post<ApiResponse<InventoryItem>>('/items', data);
   return response.data;
};

export const getInventoryItems = async (api: AxiosInstance, page = 1, limit = 10, search = '') => {
   const response = await api.get<ApiResponse<InventoryItem[]>>('/items', {
      params: { page, limit, search },
   });
   return {
      items: response.data.data,
      pagination: response.data.pagination,
   };
};

export const getInventoryItem = async (api: AxiosInstance, id: string) => {
   const response = await api.get<ApiResponse<InventoryItem>>(`/items/${id}`);
   return response.data.data;
};

export const updateInventoryItem = async (api: AxiosInstance, id: string, data: Partial<InventoryItem>) => {
   const response = await api.put<ApiResponse<InventoryItem>>(`/items/${id}`, data);
   return response.data.data;
};

export const deleteInventoryItem = async (api: AxiosInstance, id: string) => {
   const response = await api.delete<{ message: string }>(`/items/${id}`);
   return response.data;
};
