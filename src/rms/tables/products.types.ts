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
