import api from './axiosConfig';
import { User } from '../types';

export const authApi = {

  login: async (email: string, password: string): Promise<User> => {
    const { data } = await api.post<User>('/auth/login', { email, password });
    return data;
  },

  register: async (name: string, email: string, mobile: string, password: string): Promise<void> => {
    await api.post('/auth/register', { name, email, mobile, password });
  },

  verifyOtp: async (email: string, otp: string): Promise<void> => {
    await api.post('/auth/verify-otp', { email, otp });
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/auth/forgot-password', { email });
  },
};
