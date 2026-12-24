export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface CategoryLeaf {
  id_category: string;
  name: string;
  parent_id: string | null;
}
