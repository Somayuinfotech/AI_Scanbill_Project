import { apiClient } from '../lib/apiClient.js';
import { Stock, StockPayload } from '../types/stock.types.js';

export const stockService = {
  getAllStocks: () => apiClient.get<Stock[]>('/stocks'),
  getStockById: (id: string) => apiClient.get<Stock>(`/stocks/${id}`),
  createStock: (data: StockPayload) => apiClient.post<Stock>('/stocks', data),
  updateStock: (id: string, data: StockPayload) => apiClient.put<Stock>(`/stocks/${id}`, data),
  deleteStock: (id: string) => apiClient.delete<{ id: string }>(`/stocks/${id}`),
};
