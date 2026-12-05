import { apiClient } from '../lib/apiClient.js';

export interface SystemHealth {
  status: string;
  database: string;
  ocr: { provider: string; configured: boolean };
  ai: { provider: string; model: string; configured: boolean };
  uptime: number;
}

export const systemService = {
  health: () => apiClient.get<SystemHealth>('/health'),
};
