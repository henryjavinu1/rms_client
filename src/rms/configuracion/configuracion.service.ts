import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CompanyTaxProfile,
  CreateFiscalAuthorizationPayload,
  CreatePaymentMethodPayload,
  CreatePrinterPayload,
  CreateStationPayload,
  CreateTaxRatePayload,
  FiscalAuthorizationRow,
  OperationSettings,
  PaymentMethodRow,
  PrinterRow,
  StationRow,
  TaxRateRow,
  UpdateCompanyTaxProfilePayload,
  UpdateOperationSettingsPayload,
} from "./configuracion.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

/* ------------------------------- Printers -------------------------------- */

export async function fetchPrinters(idBranch: string): Promise<PrinterRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PrinterRow[]>>("/config/printers", {
      params: { idBranch },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<PrinterRow[]>("No se pudieron cargar las impresoras.")(err);
  }
}

export async function createPrinter(payload: CreatePrinterPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/config/printers", payload);
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la impresora.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la impresora.")(err);
  }
}

/* ------------------------------- Stations -------------------------------- */

export async function fetchStations(idBranch: string): Promise<StationRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<StationRow[]>>("/config/stations", {
      params: { idBranch },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<StationRow[]>("No se pudieron cargar las estaciones.")(err);
  }
}

export async function createStation(payload: CreateStationPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/config/stations", payload);
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la estación.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la estación.")(err);
  }
}

/* --------------------------- Operation settings --------------------------- */

export async function fetchOperationSettings(idBranch: string): Promise<OperationSettings | null> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<OperationSettings>>(
      `/config/operation-settings/${idBranch}`,
    );
    return data.data;
  } catch (err) {
    return unwrap<OperationSettings>("No se pudo cargar la configuración operativa.")(err);
  }
}

export async function updateOperationSettings(
  idBranch: string,
  payload: UpdateOperationSettingsPayload,
): Promise<{ id_operation_setting: string }> {
  try {
    const { data } = await apiClient.put<ApiEnvelope<{ id_operation_setting: string }>>(
      `/config/operation-settings/${idBranch}`,
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo actualizar la configuración.");
    return data.data;
  } catch (err) {
    return unwrap<{ id_operation_setting: string }>(
      "No se pudo actualizar la configuración operativa.",
    )(err);
  }
}

/* ------------------------------ Tax profile -------------------------------- */

export async function fetchCompanyTaxProfile(): Promise<CompanyTaxProfile | null> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<CompanyTaxProfile>>(
      "/security/company-tax-profile",
    );
    return data.data;
  } catch (err) {
    return unwrap<CompanyTaxProfile>("No se pudo cargar el perfil fiscal de la empresa.")(err);
  }
}

export async function updateCompanyTaxProfile(
  payload: UpdateCompanyTaxProfilePayload,
): Promise<{ id_company_tax_profile: string }> {
  try {
    const { data } = await apiClient.put<ApiEnvelope<{ id_company_tax_profile: string }>>(
      "/security/company-tax-profile",
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo guardar el perfil fiscal.");
    return data.data;
  } catch (err) {
    return unwrap<{ id_company_tax_profile: string }>(
      "No se pudo guardar el perfil fiscal de la empresa.",
    )(err);
  }
}

/* -------------------------------- Tax rates --------------------------------- */

export async function fetchTaxRates(): Promise<TaxRateRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<TaxRateRow[]>>("/security/tax-rates");
    return data.data ?? [];
  } catch (err) {
    return unwrap<TaxRateRow[]>("No se pudieron cargar las tasas de impuesto.")(err);
  }
}

export async function createTaxRate(payload: CreateTaxRatePayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/security/tax-rates", payload);
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la tasa de impuesto.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la tasa de impuesto.")(err);
  }
}

/* ----------------------------- Payment methods ------------------------------- */

export async function fetchPaymentMethods(): Promise<PaymentMethodRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PaymentMethodRow[]>>(
      "/security/payment-methods",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<PaymentMethodRow[]>("No se pudieron cargar los métodos de pago.")(err);
  }
}

export async function createPaymentMethod(payload: CreatePaymentMethodPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>(
      "/security/payment-methods",
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo crear el método de pago.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear el método de pago.")(err);
  }
}

/* ------------------------- Fiscal authorizations (CAI) ------------------------- */

export async function fetchFiscalAuthorizations(idBranch: string): Promise<FiscalAuthorizationRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<FiscalAuthorizationRow[]>>(
      "/security/fiscal-authorizations",
      { params: { idBranch } },
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<FiscalAuthorizationRow[]>("No se pudieron cargar las autorizaciones fiscales.")(
      err,
    );
  }
}

export async function createFiscalAuthorization(
  payload: CreateFiscalAuthorizationPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>(
      "/security/fiscal-authorizations",
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la autorización fiscal (CAI).");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la autorización fiscal (CAI).")(err);
  }
}
