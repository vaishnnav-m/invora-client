import { useQuery, useMutation } from '@tanstack/react-query';
import { useAxiosAuth } from '../lib/axios';
import { getDashboardData, sendDashboardReportEmail } from '../api/dashboard';

export const useDashboard = () => {
   const api = useAxiosAuth();

   return useQuery({
      queryKey: ['dashboard'],
      queryFn: () => getDashboardData(api),
   });
};

export const useSendReportEmail = () => {
   const api = useAxiosAuth();

   return useMutation({
      mutationFn: async () => {
         return sendDashboardReportEmail(api);
      },
   });
};
