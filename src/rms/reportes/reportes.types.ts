export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface SalesFilters {
  idCashRegisterSession?: string;
  idCustomer?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  page?: number;
}

/**
 * Matches `sales.fn_get_sales_filters`'s `RETURNS TABLE(...)` columns
 * (`rms_api/database/functions/07_sales.sql`). `total` is declared
 * `double precision` there (not `numeric`) — confirmed live against
 * `GET /sales`, `pg` returns it as a real JS number. `total_count` is
 * `bigint`, which `pg` always returns as a string.
 */
export interface SaleRow {
  id_sale: string;
  sales_code: string;
  type: string;
  total: number;
  status: string;
  created_at: string;
  total_count: string;
}

export interface SaleItem {
  product_name: string;
  quantity: number;
  price: number;
  sub_total: number;
}

export interface SalePayment {
  method: string;
  amount: number;
  reference: string | null;
  change_due: number;
}

export interface SaleInvoiceRef {
  invoice_number: string;
  status: string;
}

/**
 * Matches `sales.fn_get_sale_by_id_full`'s `RETURNS json` shape — the
 * function casts/builds every numeric field explicitly before emitting
 * JSON, so these genuinely are real JS numbers (confirmed live), unlike
 * the `RETURNS TABLE` list functions.
 */
export interface SaleFull {
  id_sale: string;
  sales_code: string;
  id_order: string;
  type: string;
  status: string;
  sub_total: number;
  discount: number;
  iva: number;
  tip_amount: number;
  total: number;
  customer_name: string;
  created_at: string;
  items: SaleItem[];
  payments: SalePayment[];
  invoice: SaleInvoiceRef | null;
}

export interface InvoicesFilters {
  idBranch?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  page?: number;
}

/**
 * Matches `sales.fn_get_invoices_filters`'s `RETURNS TABLE(...)` columns.
 * `total` is declared `numeric` there — `pg` returns `numeric` columns as
 * strings over the wire. `total_count` is `bigint`, also a string.
 */
export interface InvoiceRow {
  id_fiscal_invoice: string;
  invoice_number: string;
  customer_name: string;
  total: string;
  status: string;
  issued_at: string;
  total_count: string;
}

export interface InvoiceTaxBreakdownItem {
  label: string;
  percentage: number;
  taxable_amount: number;
  tax_amount: number;
}

/**
 * Matches `sales.fn_get_invoice_by_id_full`'s `RETURNS json` shape — same
 * explicit-cast-before-json convention as `fn_get_sale_by_id_full`, so
 * these are real JS numbers.
 */
export interface InvoiceFull {
  id_fiscal_invoice: string;
  invoice_number: string;
  issuer_legal_name: string;
  issuer_rtn: string;
  customer_name: string;
  customer_rtn: string | null;
  sub_total: number;
  total_discount: number;
  total_tax: number;
  total: number;
  status: string;
  issued_at: string;
  voided_at: string | null;
  void_reason: string | null;
  tax_breakdown: InvoiceTaxBreakdownItem[];
}
