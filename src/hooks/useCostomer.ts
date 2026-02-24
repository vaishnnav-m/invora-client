import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAxiosAuth } from "../lib/axios";
import {
   createCustomer,
   getCustomers,
   getCustomer,
   updateCustomer,
   deleteCustomer,
   type CreateCustomerData
} from "../api/coustomers";
import type { Customer } from "../types";

export const useCustomers = (page = 1, limit = 10, search = '') => {
   const api = useAxiosAuth();
   return useQuery({
      queryKey: ['customers', page, limit, search],
      queryFn: () => getCustomers(api, page, limit, search),
      placeholderData: (previousData) => previousData,
   });
};

export const useCustomer = (id: string) => {
   const api = useAxiosAuth();
   return useQuery({
      queryKey: ['customers', id],
      queryFn: () => getCustomer(api, id),
      enabled: !!id,
   });
};

export const useCreateCustomer = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async (newCustomer: CreateCustomerData) => {
         return createCustomer(api, newCustomer);
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ['customers'] });
      },
   });
};

export const useUpdateCustomer = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: Partial<Customer> }) => {
         return updateCustomer(api, id, data);
      },
      onSuccess: (_, variables) => {
         queryClient.invalidateQueries({ queryKey: ['customers'] });
         queryClient.invalidateQueries({ queryKey: ['customers', variables.id] });
      },
   });
};

export const useDeleteCustomer = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async (id: string) => {
         return deleteCustomer(api, id);
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ['customers'] });
      },
   });
};
