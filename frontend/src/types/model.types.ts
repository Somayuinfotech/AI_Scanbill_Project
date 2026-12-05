export interface ProductModel {
  id: string;
  name: string;
  description: string | null;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductModelPayload {
  name: string;
  description: string;
}
