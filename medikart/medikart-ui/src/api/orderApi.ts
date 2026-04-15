import api from './axiosConfig';
import { Order, Cart } from '../types';

export const orderApi = {

  placeOrder: async (cart: Cart, deliveryAddress: string): Promise<Order> => {
    const { data } = await api.post<Order>('/orders', { cart, deliveryAddress });
    return data;
  },

  listMyOrders: async (): Promise<Order[]> => {
    const { data } = await api.get<Order[]>('/orders');
    return data;
  },

  getOrder: async (id: string): Promise<Order> => {
    const { data } = await api.get<Order>(`/orders/${id}`);
    return data;
  },

  cancelOrder: async (id: string): Promise<void> => {
    await api.post(`/orders/${id}/cancel`);
  },

  initiatePayment: async (orderId: string, method: string): Promise<{ paymentUrl: string }> => {
    const { data } = await api.post(`/payments/initiate`, { orderId, method });
    return data;
  },
};
