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

export interface CategoryRow {
  id_category: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  parent_name: string | null;
  display_order: number;
  is_active: boolean;
  total_count: string;
}

export interface CreateCategoryPayload {
  name: string;
  isActive: boolean;
  description?: string;
  parentId?: string;
  displayOrder?: number;
}
