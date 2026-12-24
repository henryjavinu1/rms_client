import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CreatePurchaseOrderPayload,
  CreatePurchaseOrderResult,
  CreatePurchaseReceiptPayload,
  CreatePurchaseReceiptResult,
  CreateSupplierBankAccountPayload,
  CreateSupplierContactPayload,
  CreateSupplierPayload,
  PurchaseOrderRow,
  PurchaseReceiptRow,
  SupplierBankAccount,
  SupplierContact,
  SupplierRow,
} from "./compras.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchSuppliers(): Promise<SupplierRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<SupplierRow[]>>("/inventory/suppliers");
    return data.data ?? [];
  } catch (err) {
    return unwrap<SupplierRow[]>("No se pudieron cargar los proveedores.")(err);
  }
}

export async function createSupplier(payload: CreateSupplierPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/inventory/suppliers", payload);
    if (!data.data) throw new Error(data.message ?? "No se pudo crear el proveedor.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear el proveedor.")(err);
  }
}

export async function fetchSupplierContacts(idSupplier: string): Promise<SupplierContact[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<SupplierContact[]>>(
      `/inventory/suppliers/${idSupplier}/contacts`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<SupplierContact[]>("No se pudieron cargar los contactos.")(err);
  }
}

export async function createSupplierContact(
  idSupplier: string,
  payload: CreateSupplierContactPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>(
      `/inventory/suppliers/${idSupplier}/contacts`,
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo crear el contacto.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear el contacto.")(err);
  }
}

export async function fetchSupplierBankAccounts(
  idSupplier: string,
): Promise<SupplierBankAccount[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<SupplierBankAccount[]>>(
      `/inventory/suppliers/${idSupplier}/bank-accounts`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<SupplierBankAccount[]>("No se pudieron cargar las cuentas bancarias.")(err);
  }
}

export async function createSupplierBankAccount(
  idSupplier: string,
  payload: CreateSupplierBankAccountPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>(
      `/inventory/suppliers/${idSupplier}/bank-accounts`,
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la cuenta bancaria.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la cuenta bancaria.")(err);
  }
}

export async function fetchPurchaseOrders(): Promise<PurchaseOrderRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PurchaseOrderRow[]>>(
      "/inventory/purchase-orders",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<PurchaseOrderRow[]>("No se pudieron cargar las órdenes de compra.")(err);
  }
}

export async function createPurchaseOrder(
  payload: CreatePurchaseOrderPayload,
): Promise<CreatePurchaseOrderResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<CreatePurchaseOrderResult>>(
      "/inventory/purchase-orders",
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la orden de compra.");
    return data.data;
  } catch (err) {
    return unwrap<CreatePurchaseOrderResult>("No se pudo crear la orden de compra.")(err);
  }
}

export async function fetchPurchaseReceipts(idPurchaseOrder: string): Promise<PurchaseReceiptRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PurchaseReceiptRow[]>>(
      `/inventory/purchase-orders/${idPurchaseOrder}/receipts`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<PurchaseReceiptRow[]>("No se pudieron cargar las recepciones.")(err);
  }
}

export async function createPurchaseReceipt(
  idPurchaseOrder: string,
  payload: CreatePurchaseReceiptPayload,
): Promise<CreatePurchaseReceiptResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<CreatePurchaseReceiptResult>>(
      `/inventory/purchase-orders/${idPurchaseOrder}/receipts`,
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo registrar la recepción.");
    return data.data;
  } catch (err) {
    return unwrap<CreatePurchaseReceiptResult>("No se pudo registrar la recepción.")(err);
  }
}
