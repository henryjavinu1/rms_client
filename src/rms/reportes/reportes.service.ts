import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  InvoiceFull,
  InvoiceRow,
  InvoicesFilters,
  SaleFull,
  SaleRow,
  SalesFilters,
} from "./reportes.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchSales(filters: SalesFilters = {}): Promise<SaleRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<SaleRow[]>>("/sales", {
      params: filters,
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<SaleRow[]>("No se pudieron cargar las ventas.")(err);
  }
}

export async function fetchSaleById(id: string): Promise<SaleFull> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<SaleFull>>(`/sales/${id}`);
    if (!data.data) throw new Error(data.message ?? "No se pudo cargar la venta.");
    return data.data;
  } catch (err) {
    return unwrap<SaleFull>("No se pudo cargar la venta.")(err);
  }
}

export async function fetchInvoices(filters: InvoicesFilters = {}): Promise<InvoiceRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<InvoiceRow[]>>("/sales/invoices", {
      params: filters,
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<InvoiceRow[]>("No se pudieron cargar las facturas.")(err);
  }
}

export async function fetchInvoiceById(id: string): Promise<InvoiceFull> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<InvoiceFull>>(`/sales/invoices/${id}`);
    if (!data.data) throw new Error(data.message ?? "No se pudo cargar la factura.");
    return data.data;
  } catch (err) {
    return unwrap<InvoiceFull>("No se pudo cargar la factura.")(err);
  }
}
