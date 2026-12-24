export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface ProductRow {
  id_product: string;
  product_code: string;
  name: string;
  category_name: string;
  product_type: string;
  price: number | null;
  cost: number | null;
  is_available: boolean;
  is_active: boolean;
  total_count: string;
}

export interface CreateProductPayload {
  idCategory: string;
  productCode: string;
  name: string;
  description: string;
  productType: "PLATILLO" | "REVENTA" | "SERVICIO";
  idStation?: string;
  price?: number;
  cost?: number;
  costSource?: "MANUAL" | "RECETA";
  showInMenu?: boolean;
  manageBatches?: boolean;
  isPerishable?: boolean;
  isService?: boolean;
}

export interface UpdateProductPayload {
  idCategory?: string;
  name?: string;
  description?: string;
  price?: number;
  cost?: number;
  idStation?: string;
  showInMenu?: boolean;
  costSource?: string;
}
