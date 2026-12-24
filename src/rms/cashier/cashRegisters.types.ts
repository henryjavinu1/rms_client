export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface CashRegisterRow {
  id_cash_register: string;
  name: string;
  id_branch: string;
  arqueo_obligatorio: boolean;
  is_active: boolean;
  has_open_session: boolean;
}

export interface OpenSessionPayload {
  idCashRegister: string;
  openingAmount: number;
  observations?: string;
}

export interface ActiveSessionRow {
  id_cash_register_session: string;
  id_user: string;
  nick_name: string;
  opened_at: string;
  opening_amount: number;
}
