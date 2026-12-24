"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { fetchInvoiceById, fetchInvoices } from "./reportes.service";
import type { InvoiceFull, InvoiceRow } from "./reportes.types";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function FacturasTab() {
  const [dateFrom, setDateFrom] = useState(daysAgoIso(30));
  const [dateTo, setDateTo] = useState(todayIso());
  const [status, setStatus] = useState("");

  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<InvoiceFull | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  async function loadInvoices() {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchInvoices({
        idBranch: ACTIVE_BRANCH_ID,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        status: status || undefined,
        limit: 50,
        page: 1,
      });
      setInvoices(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las facturas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function openDetail(id: string) {
    setSelectedId(id);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const full = await fetchInvoiceById(id);
      setDetail(full);
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "No se pudo cargar la factura.");
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() {
    setSelectedId(null);
    setDetail(null);
    setDetailError(null);
  }

  return (
    <div className="space-y-4">
      <Card>
        <p className="mb-3 text-sm font-semibold text-gray-900">Filtros</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-gray-700">Desde</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Hasta</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Estado</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="">Todos</option>
              <option value="EMITIDA">Emitida</option>
              <option value="ANULADA">Anulada</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              onClick={loadInvoices}
              disabled={loading}
              className="w-full border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {loading ? "Buscando…" : "Buscar"}
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <p className="mb-3 text-sm font-semibold text-gray-900">Facturas</p>
        {loading ? (
          <p className="text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : invoices.length === 0 ? (
          <p className="text-sm text-gray-500">
            No hay facturas fiscales en el rango seleccionado. Esta sucursal no tiene una
            autorización fiscal activa, por lo que aún no se ha emitido ninguna factura.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500">
                  <th className="pb-2 pr-4">No. factura</th>
                  <th className="pb-2 pr-4">Cliente</th>
                  <th className="pb-2 pr-4">Estado</th>
                  <th className="pb-2 pr-4">Emitida</th>
                  <th className="pb-2 pr-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr
                    key={inv.id_fiscal_invoice}
                    onClick={() => openDetail(inv.id_fiscal_invoice)}
                    className="cursor-pointer border-b border-gray-100 text-gray-700 hover:bg-gray-50"
                  >
                    <td className="py-2 pr-4 font-medium text-brand-700">{inv.invoice_number}</td>
                    <td className="py-2 pr-4">{inv.customer_name}</td>
                    <td className="py-2 pr-4">{inv.status}</td>
                    <td className="py-2 pr-4">{new Date(inv.issued_at).toLocaleString()}</td>
                    <td className="py-2 pr-4 text-right">L {Number(inv.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selectedId ? (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">Detalle de factura</p>
            <button
              type="button"
              onClick={closeDetail}
              className="text-xs text-gray-500 hover:underline"
            >
              Cerrar
            </button>
          </div>

          {detailLoading ? (
            <p className="text-sm text-gray-500">Cargando…</p>
          ) : detailError ? (
            <p className="text-sm text-red-700">{detailError}</p>
          ) : detail ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-700 sm:grid-cols-3">
                <p>
                  <span className="text-gray-500">No. factura:</span> {detail.invoice_number}
                </p>
                <p>
                  <span className="text-gray-500">Estado:</span> {detail.status}
                </p>
                <p>
                  <span className="text-gray-500">Emitida:</span>{" "}
                  {new Date(detail.issued_at).toLocaleString()}
                </p>
                <p>
                  <span className="text-gray-500">Emisor:</span> {detail.issuer_legal_name}
                </p>
                <p>
                  <span className="text-gray-500">RTN emisor:</span> {detail.issuer_rtn}
                </p>
                <p>
                  <span className="text-gray-500">Cliente:</span> {detail.customer_name}
                </p>
                {detail.customer_rtn ? (
                  <p>
                    <span className="text-gray-500">RTN cliente:</span> {detail.customer_rtn}
                  </p>
                ) : null}
                {detail.voided_at ? (
                  <p>
                    <span className="text-gray-500">Anulada:</span>{" "}
                    {new Date(detail.voided_at).toLocaleString()}
                    {detail.void_reason ? ` · ${detail.void_reason}` : ""}
                  </p>
                ) : null}
              </div>

              <div>
                <p className="mb-1 text-xs font-medium text-gray-700">Desglose de impuestos</p>
                {detail.tax_breakdown.length === 0 ? (
                  <p className="text-sm text-gray-500">Sin desglose de impuestos.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500">
                        <th className="pb-1 pr-4">Impuesto</th>
                        <th className="pb-1 pr-4 text-right">%</th>
                        <th className="pb-1 pr-4 text-right">Base gravable</th>
                        <th className="pb-1 pr-4 text-right">Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.tax_breakdown.map((t, idx) => (
                        <tr key={idx} className="border-b border-gray-100 text-gray-700">
                          <td className="py-1 pr-4">{t.label}</td>
                          <td className="py-1 pr-4 text-right">{t.percentage}%</td>
                          <td className="py-1 pr-4 text-right">
                            L {t.taxable_amount.toFixed(2)}
                          </td>
                          <td className="py-1 pr-4 text-right">L {t.tax_amount.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex justify-between gap-6 border-t border-gray-200 pt-3 text-sm text-gray-700 sm:w-64 sm:self-end">
                <div className="w-full space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal</span>
                    <span>L {detail.sub_total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Descuento</span>
                    <span>L {detail.total_discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Impuesto</span>
                    <span>L {detail.total_tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-gray-900">
                    <span>Total</span>
                    <span>L {detail.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
