export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface KitchenMonitor {
  pending_count: string;
  preparing_count: string;
  ready_count: string;
  late_count: string;
}

export interface KitchenTicketItem {
  id_order_item: string;
  id_order: string;
  order_number: number;
  order_type: string;
  table_number: number | null;
  product_name: string;
  quantity: number;
  notes: string | null;
  kitchen_status: string;
  sent_at: string;
  minutes_elapsed: number;
  color: string;
  modifiers: Array<{ name: string }>;
}
