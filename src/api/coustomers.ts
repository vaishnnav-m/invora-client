import type { AxiosInstance } from "axios";
import type { ApiResponse, Customer } from "../types";

export type CreateCustomerData = Omit<Customer, 'id'>;

export const createCustomer = async (api: AxiosInstance, data: CreateCustomerData) => {
   const response = await api.post<ApiResponse<Customer>>('/customers', data);
   return response.data;
};

export const getCustomers = async (api: AxiosInstance, page = 1, limit = 10, search = '') => {
   const response = await api.get<ApiResponse<Customer[]>>('/customers', {
      params: { page, limit, search },
   });
   return {
      customers: response.data.data,
      pagination: response.data.pagination,
   };
};

export const getCustomer = async (api: AxiosInstance, id: string) => {
   const response = await api.get<ApiResponse<Customer>>(`/customers/${id}`);
   return response.data.data;
};

export const updateCustomer = async (api: AxiosInstance, id: string, data: Partial<Customer>) => {
   const response = await api.put<ApiResponse<Customer>>(`/customers/${id}`, data);
   return response.data.data;
};

export const deleteCustomer = async (api: AxiosInstance, id: string) => {
   const response = await api.delete<{ message: string }>(`/customers/${id}`);
   return response.data;
};
