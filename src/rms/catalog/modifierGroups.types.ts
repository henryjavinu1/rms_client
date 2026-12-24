export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface ProductModifierGroup {
  id_modifier_group: string;
  name: string;
  selection_type: "UNICA" | "MULTIPLE";
  is_required: boolean;
}

export interface ModifierOption {
  id_modifier: string;
  name: string;
  /** `numeric` column — the `pg` driver returns it as a string, not a number. */
  extra_price: string;
  id_ingredient: string | null;
  ingredient_name: string | null;
  quantity: number | null;
}

export interface ModifierGroupRow {
  id_modifier_group: string;
  name: string;
  selection_type: string;
  is_required: boolean;
  max_selections: number | null;
  total_count: string;
}

export interface CreateModifierGroupPayload {
  name: string;
  selectionType: "UNICA" | "MULTIPLE";
  isRequired?: "true" | "false";
  maxSelections?: number;
}

export interface CreateModifierPayload {
  name: string;
  extraPrice?: number;
}
