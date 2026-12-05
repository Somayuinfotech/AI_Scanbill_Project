export interface Stock {
  id: string;
  productName: string;
  modelId: string | null;
  model?: { id: string; name: string } | null;
  price: number;
  quantity: number;
  totalStock: number;
  newStock: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockPayload {
  productName: string;
  modelId: string | null;
  price: number;
  quantity: number;
  totalStock: number;
  newStock: number;
}
