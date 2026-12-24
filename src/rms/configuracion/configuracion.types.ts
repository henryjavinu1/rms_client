export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

/* ---------------------------------------------------------------------- */
/* Printers (config.printers)                                             */
/* ---------------------------------------------------------------------- */

export type PrinterConnectionType = "USB" | "RED" | "BLUETOOTH";
export type PrinterPaperWidth = 58 | 80;
export type PrinterUsage = "RECIBO" | "COMANDA" | "FACTURA";

/**
 * `config.fn_get_printers` — verified live against `database/functions/02_config.sql`.
 * `paper_width` is `smallint` → real number. `total_count` is `bigint` → string.
 */
export interface PrinterRow {
  id_printer: string;
  id_branch: string;
  name: string;
  connection_type: PrinterConnectionType;
  paper_width: PrinterPaperWidth;
  usage: PrinterUsage;
  address: string | null;
  is_active: boolean;
  total_count: string;
}

export interface CreatePrinterPayload {
  idBranch: string;
  name: string;
  connectionType: PrinterConnectionType;
  paperWidth: PrinterPaperWidth;
  usage: PrinterUsage;
  address?: string;
}

/* ---------------------------------------------------------------------- */
/* Stations (config.stations)                                             */
/* ---------------------------------------------------------------------- */

/** `config.fn_get_stations` — `has_screen`/`is_active` booleans, `total_count` bigint → string. */
export interface StationRow {
  id_station: string;
  id_branch: string;
  name: string;
  id_printer: string | null;
  printer_name: string | null;
  has_screen: boolean;
  is_active: boolean;
  total_count: string;
}

export interface CreateStationPayload {
  idBranch: string;
  name: string;
  hasScreen?: boolean;
  idPrinter?: string;
}

/* ---------------------------------------------------------------------- */
/* Operation settings (config.operation_settings) — singleton per branch  */
/* ---------------------------------------------------------------------- */

export type InventoryDeductionMoment = "AL_ENVIAR_COCINA" | "AL_COBRAR";
export type OrderNumberReset = "DIARIO" | "NUNCA";

/**
 * `config.fn_get_operation_settings` — verified against `02_config.sql`.
 * `tip_percentage`, `max_cashier_discount_pct`, `delivery_fee_default` are
 * `numeric` → strings. `kitchen_warning_minutes`/`kitchen_late_minutes` are
 * `integer` → real numbers.
 */
export interface OperationSettings {
  id_operation_setting: string;
  id_branch: string;
  currency_code: string;
  currency_symbol: string;
  tip_enabled: boolean;
  tip_percentage: string | null;
  max_cashier_discount_pct: string;
  kitchen_warning_minutes: number;
  kitchen_late_minutes: number;
  inventory_deduction_moment: InventoryDeductionMoment;
  delivery_fee_default: string;
  order_number_reset: OrderNumberReset;
  allow_negative_stock: boolean;
}

export interface UpdateOperationSettingsPayload {
  currencyCode?: string;
  currencySymbol?: string;
  tipEnabled?: boolean;
  tipPercentage?: number;
  maxCashierDiscountPct?: number;
  kitchenWarningMinutes?: number;
  kitchenLateMinutes?: number;
  inventoryDeductionMoment?: InventoryDeductionMoment;
  deliveryFeeDefault?: number;
  orderNumberReset?: OrderNumberReset;
  allowNegativeStock?: boolean;
}

/* ---------------------------------------------------------------------- */
/* Company tax profile (security.company_tax_profile) — global singleton  */
/* ---------------------------------------------------------------------- */

/** `security.fn_get_company_tax_profile` — every column is string|null, no numerics. */
export interface CompanyTaxProfile {
  id_company_tax_profile: string;
  legal_name: string;
  rtn: string;
  commercial_name: string | null;
  fiscal_address: string | null;
  phone: string | null;
  mobile_phone: string | null;
  email: string | null;
  email_secondary: string | null;
  logo_url: string | null;
}

export interface UpdateCompanyTaxProfilePayload {
  legalName: string;
  rtn: string;
  commercialName?: string;
  fiscalAddress?: string;
  phone?: string;
  mobilePhone?: string;
  email?: string;
  emailSecondary?: string;
}

/* ---------------------------------------------------------------------- */
/* Tax rates (security.tax_rates)                                         */
/* ---------------------------------------------------------------------- */

export type TaxRateType = "ISV_GENERAL" | "ISV_SELECTIVO" | "EXENTO" | "EXONERADO";
export type TaxRateCalcType = "PERCENTAGE" | "FIXED";

/**
 * `security.fn_get_tax_rates` — `percentage`/`fixed_amount` are `numeric` →
 * strings. List variant drops `fiscal_code`/`created_at`/`updated_at`.
 */
export interface TaxRateRow {
  id_tax_rate: string;
  name: string;
  tax_type: TaxRateType;
  calc_type: TaxRateCalcType;
  percentage: string | null;
  fixed_amount: string | null;
  is_default: boolean;
  is_active: boolean;
  total_count: string;
}

export interface CreateTaxRatePayload {
  name: string;
  taxType: TaxRateType;
  calcType: TaxRateCalcType;
  percentage?: number;
  fixedAmount?: number;
  fiscalCode?: string;
  isDefault?: boolean;
  isActive?: boolean;
}

/* ---------------------------------------------------------------------- */
/* Payment methods (security.payment_methods)                             */
/* ---------------------------------------------------------------------- */

/** `security.fn_get_payment_methods` — no numeric columns, not paginated. */
export interface PaymentMethodRow {
  id_payment_method: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export interface CreatePaymentMethodPayload {
  name: string;
  description?: string;
  isActive?: boolean;
}

/* ---------------------------------------------------------------------- */
/* Fiscal authorizations / CAI (security.fiscal_document_authorizations)  */
/* ---------------------------------------------------------------------- */

export type FiscalDocumentType = "FACTURA" | "NOTA_CREDITO" | "NOTA_DEBITO";

/**
 * `security.fn_get_fiscal_authorizations` — `range_start`/`range_end` are
 * `varchar` zero-padded by SQL `LPAD`, never parse as int. `is_expired` is a
 * computed boolean. `total_count` is bigint → string. Confirmed live: the
 * list row also includes `expiration_date` (ISO timestamp string) despite
 * the backend-mapping report describing it as dropped from the list variant.
 */
export interface FiscalAuthorizationRow {
  id_fiscal_authorization: string;
  id_branch: string;
  document_type: FiscalDocumentType;
  cai: string;
  range_start: string;
  range_end: string;
  expiration_date: string;
  is_active: boolean;
  is_expired: boolean;
  total_count: string;
}

export interface CreateFiscalAuthorizationPayload {
  idBranch: string;
  cai: string;
  establishmentNumber: string;
  emissionPoint: string;
  registerNumber: string;
  rangeStart: string;
  rangeEnd: string;
  authorizationDate: string;
  expirationDate: string;
  isActive?: boolean;
  notes?: string;
  documentType?: FiscalDocumentType;
}
