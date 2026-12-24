export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface ExpenseCategory {
  id_expense_category: string;
  name: string;
  is_active: boolean;
}

export interface CashMovement {
  id_cash_movements: string;
  movement_type: string;
  descriptions: string;
  amount: number;
  created_at: string;
}

export interface PendingOrder {
  order_number: number;
  order_type: string;
  status: string;
}

export interface SalesByPaymentMethod {
  payment_method_name: string;
  total_amount: number;
  sale_count: string;
}

export interface CreateMovementPayload {
  type: "INGRESO" | "EGRESO";
  amount: number;
  descriptions: string;
  idCashRegisterSession?: string;
  idExpenseCategory?: string;
}

export interface CreateClosurePayload {
  idCashRegisterSession: string;
  cashCounted: number;
  observations?: string;
}

export interface CloseSessionPayload {
  closingAmount: number;
  observations?: string;
}

export interface ForceCloseSessionPayload {
  closingAmount: number;
  reason: string;
}
