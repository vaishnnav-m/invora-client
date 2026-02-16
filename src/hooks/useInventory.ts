
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
   createInventoryItem,
   getInventoryItems,
   getInventoryItem,
   updateInventoryItem,
   deleteInventoryItem
} from '../api/items';
import type { CreateInventoryItemData } from '../api/items';
import type { InventoryItem } from '../types';
import { useAxiosAuth } from '../lib/axios';


export const useInventoryItems = (page = 1, limit = 10) => {
   const api = useAxiosAuth();
   return useQuery({
      queryKey: ['inventory', page, limit],
      queryFn: () => getInventoryItems(api, page, limit),
      placeholderData: (previousData) => previousData, // keep previous data while fetching new page
   });
};

export const useInventoryItem = (id: string) => {
   const api = useAxiosAuth();
   return useQuery({
      queryKey: ['inventory', id],
      queryFn: () => getInventoryItem(api, id),
      enabled: !!id,
   });
};

export const useCreateInventoryItem = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async (newItem: CreateInventoryItemData) => {
         return createInventoryItem(api, newItem);
      },
      onSuccess: () => {
         // Invalidate and refetch inventory queries
         queryClient.invalidateQueries({ queryKey: ['inventory'] });
      },
   });
};

export const useUpdateInventoryItem = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: Partial<InventoryItem> }) => {
         return updateInventoryItem(api, id, data);
      },
      onSuccess: (_, variables) => {
         queryClient.invalidateQueries({ queryKey: ['inventory'] });
         queryClient.invalidateQueries({ queryKey: ['inventory', variables.id] });
      },
   });
};

export const useDeleteInventoryItem = () => {
   const queryClient = useQueryClient();
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async (id: string) => {
         return deleteInventoryItem(api, id);
      },
      onSuccess: () => {
         queryClient.invalidateQueries({ queryKey: ['inventory'] });
      },
   });
};
