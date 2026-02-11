
import type { AxiosInstance } from 'axios';
import type { InventoryItem } from '../types';

export type CreateInventoryItemData = Omit<InventoryItem, 'id'>;

interface ApiResponse<T> {
   success: boolean;
   data: T;
}

export const createInventoryItem = async (api: AxiosInstance, data: CreateInventoryItemData) => {
   const response = await api.post<ApiResponse<InventoryItem>>('/items', data);
   return response.data.data;
};

export const getInventoryItems = async (api: AxiosInstance) => {
   const response = await api.get<ApiResponse<InventoryItem[]>>('/items');
   return response.data.data;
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
