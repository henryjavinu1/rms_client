export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface PaymentMethod {
  id_payment_method: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export interface SalePaymentInput {
  idPaymentMethod: string;
  amount: number;
  amountTendered?: number;
  reference?: string;
}

export interface RegisterSalePayload {
  idOrder: string;
  idCashRegisterSession: string;
  payments: SalePaymentInput[];
  documentType?: "TICKET" | "FACTURA";
  idCustomer?: string;
  itemIds?: string[];
}

export interface RegisterSaleResult {
  o_id_sale: string;
  o_sales_code: string;
  /** `numeric` column from a `RETURNS TABLE` function — `pg` returns it as a string. */
  o_change_due: string;
  o_id_fiscal_invoice: string | null;
  o_invoice_number: string | null;
}
