import { useMemo } from 'react';
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';

export const useAxiosAuth = () => {
   const { getToken } = useAuth();

   const instance = useMemo(() => {
      const axiosInstance = axios.create({
         baseURL: import.meta.env.VITE_API_URL,
      });

      axiosInstance.interceptors.request.use(async config => {
         const token = await getToken();

         if (token) {
            config.headers.Authorization = `Bearer ${token}`;
         }

         return config;
      });

      return axiosInstance;
   }, [getToken]);

   return instance;
};
