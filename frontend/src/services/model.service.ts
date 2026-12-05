import { apiClient } from '../lib/apiClient.js';
import { ProductModel, ProductModelPayload } from '../types/model.types.js';

export const modelService = {
  getAllModels: () => apiClient.get<ProductModel[]>('/models'),
  createModel: (data: ProductModelPayload) => apiClient.post<ProductModel>('/models', data),
  updateModel: (id: string, data: ProductModelPayload) => apiClient.put<ProductModel>(`/models/${id}`, data),
  deleteModel: (id: string) =>
    apiClient.delete<{ id: string; unlinkedProducts: number }>(`/models/${id}`),
};
