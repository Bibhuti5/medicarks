import api from './axiosConfig';
import { Medicine } from '../types';

export const catalogApi = {

  list: async (search?: string, category?: string): Promise<Medicine[]> => {
    const { data } = await api.get<Medicine[]>('/catalog/medicines', {
      params: { search, category },
    });
    return data;
  },

  getById: async (id: string): Promise<Medicine> => {
    const { data } = await api.get<Medicine>(`/catalog/medicines/${id}`);
    return data;
  },

  getCategories: async (): Promise<string[]> => {
    const { data } = await api.get<string[]>('/catalog/categories');
    return data;
  },
};
