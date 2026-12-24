export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export type OrderStatus =
  | "ABIERTA"
  | "PENDIENTE"
  | "CUENTA_SOLICITADA"
  | "PAGO_PARCIAL"
  | "PAGADA"
  | "CERRADA"
  | "ANULADA";

export interface OrderItemModifier {
  id_modifier: string;
  name: string;
  extra_price: number;
}

export interface OrderItem {
  id_order_item: string;
  id_product: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  modifiers_total: number;
  notes: string | null;
  seat_number: number | null;
  kitchen_status: string;
  id_station: string;
  station_name: string;
  modifiers: OrderItemModifier[];
}

export interface OrderFull {
  id_order: string;
  order_number: number;
  order_type: string;
  status: OrderStatus;
  id_branch: string;
  id_table: string | null;
  table_number: number | null;
  id_waiter: string | null;
  waiter_nick: string | null;
  id_customer: string | null;
  customer_name: string;
  guests: number | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  tip_amount: number;
  total: number;
  opened_at: string;
  closed_at: string | null;
  items: OrderItem[];
}

export interface CreateOrderPayload {
  idBranch: string;
  orderType: "MESA" | "MOSTRADOR" | "LLEVAR" | "DOMICILIO";
  idTable?: string;
  idWaiter?: string;
  idCustomer?: string;
  guests?: number;
}

export interface AddOrderItemPayload {
  idProduct: string;
  quantity: number;
  notes?: string;
  seatNumber?: number;
  modifierIds?: string[];
}

export interface SendToKitchenResult {
  o_kitchen_tickets_created: number;
  o_items_sent: number;
}

export interface MoveTablePayload {
  toTable: string;
  reason?: string;
  authorizedBy?: string;
}

export interface MergeTablesPayload {
  idOrderOrigin: string;
  idOrderDestination: string;
  reason?: string;
  authorizedBy?: string;
}
