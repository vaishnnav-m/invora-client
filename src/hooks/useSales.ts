import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAxiosAuth } from '../lib/axios';
import {
   createSale,
   getSales,
   getSale,
   updateSale,
   deleteSale,
   type CreateSalesDto
} from '../api/sales';


export const useSales = (page = 1, limit = 10, customerId?: string) => {
   const api = useAxiosAuth();
   return useQuery({
      queryKey: ['sales', page, limit, customerId],
      queryFn: () => getSales(api, page, limit, customerId),
      placeholderData: (previousData) => previousData,
   });
};

export const useSale = (id: string) => {
   const api = useAxiosAuth();
   return useQuery({
      queryKey: ['sales', id],
      queryFn: () => getSale(api, id),
      enabled: !!id,
   });
};

export const useCreateSale = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async (newSale: CreateSalesDto) => {
         return createSale(api, newSale);
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ['sales'] });
         queryClient.invalidateQueries({ queryKey: ['inventory'] }); // Sale affects inventory
      },
   });
};

export const useUpdateSale = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: Partial<CreateSalesDto> }) => {
         return updateSale(api, id, data);
      },
      onSuccess: (_, variables) => {
         queryClient.invalidateQueries({ queryKey: ['sales'] });
         queryClient.invalidateQueries({ queryKey: ['sales', variables.id] });
      },
   });
};

export const useDeleteSale = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async (id: string) => {
         return deleteSale(api, id);
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ['sales'] });
      },
   });
};
