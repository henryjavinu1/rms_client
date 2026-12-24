export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

/** Matches `inventory.fn_get_suppliers_filters`'s actual RETURNS TABLE columns. */
export interface SupplierRow {
  id_supplier: string;
  name: string;
  business_name: string;
  tax_identifier: string;
  phone: string | null;
  is_active: boolean;
  total_count: string;
}

export interface CreateSupplierPayload {
  name: string;
  businessName: string;
  taxIdentifier: string;
  entityType?: string;
  supplierType?: string;
  phone?: string;
  email?: string;
  address?: string;
  contact?: string;
  country?: string;
}

export interface SupplierContact {
  id_contact: string;
  name: string;
  phone: string | null;
  email: string | null;
  role: string | null;
}

export interface CreateSupplierContactPayload {
  name: string;
  phone?: string;
  email?: string;
  role?: string;
}

export interface SupplierBankAccount {
  id_account: string;
  bank_name: string;
  account_number: string;
  account_type: string | null;
  currency: string | null;
  is_primary: boolean;
}

export interface CreateSupplierBankAccountPayload {
  bankName: string;
  accountNumber: string;
  accountType?: string;
  currency?: string;
  isPrimary?: boolean;
}

export type PurchaseOrderStatus = "DRAFT" | "PENDIENTE" | "PARCIAL" | "RECIBIDA" | "CANCELADA";

export interface PurchaseOrderRow {
  id_purchase_order: string;
  purchase_order_number: string;
  supplier_name: string;
  order_date: string;
  /** `numeric` column from a RETURNS TABLE function — pg returns it as a string. */
  total_amount: string;
  status: string;
  total_count: string;
}

export interface PurchaseOrderDetailInput {
  idProduct: string;
  quantityOrdered: number;
  unitCost: number;
  discountAmount?: number;
  taxAmount?: number;
}

export interface CreatePurchaseOrderPayload {
  idSupplier: string;
  idWarehouse: string;
  orderDate: string;
  expectedDate: string;
  details: PurchaseOrderDetailInput[];
  observations?: string;
}

export interface CreatePurchaseOrderResult {
  o_id_purchase_order: string;
  o_purchase_order_number: string;
}

export interface PurchaseReceiptRow {
  id_purchase_receipt: string;
  receipt_number: string;
  receipt_date: string;
  supplier_invoice: string | null;
  status: string;
}

export interface PurchaseReceiptDetailInput {
  idProduct: string;
  quantityReceived: number;
  unitCost: number;
  price?: number;
  wholesalePrice?: number;
  idInternalLocation?: string;
  batchCode?: string;
  expirationDate?: string;
}

export interface CreatePurchaseReceiptPayload {
  receiptDate: string;
  details: PurchaseReceiptDetailInput[];
  supplierInvoice?: string;
  observations?: string;
}

export interface CreatePurchaseReceiptResult {
  o_id_purchase_receipt: string;
  o_receipt_number: string;
}
