"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { fetchSaleById, fetchSales } from "./reportes.service";
import type { SaleFull, SaleRow } from "./reportes.types";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function VentasTab() {
  const [dateFrom, setDateFrom] = useState(daysAgoIso(7));
  const [dateTo, setDateTo] = useState(todayIso());
  const [status, setStatus] = useState("");

  const [sales, setSales] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SaleFull | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  async function loadSales() {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchSales({
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        status: status || undefined,
        limit: 50,
        page: 1,
      });
      setSales(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las ventas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function openDetail(id: string) {
    setSelectedId(id);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const full = await fetchSaleById(id);
      setDetail(full);
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "No se pudo cargar la venta.");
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
              <option value="PAGADA">Pagada</option>
              <option value="ANULADA">Anulada</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              onClick={loadSales}
              disabled={loading}
              className="w-full border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {loading ? "Buscando…" : "Buscar"}
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <p className="mb-3 text-sm font-semibold text-gray-900">Ventas</p>
        {loading ? (
          <p className="text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : sales.length === 0 ? (
          <p className="text-sm text-gray-500">No hay ventas en el rango seleccionado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500">
                  <th className="pb-2 pr-4">Código</th>
                  <th className="pb-2 pr-4">Tipo</th>
                  <th className="pb-2 pr-4">Estado</th>
                  <th className="pb-2 pr-4">Fecha</th>
                  <th className="pb-2 pr-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr
                    key={s.id_sale}
                    onClick={() => openDetail(s.id_sale)}
                    className="cursor-pointer border-b border-gray-100 text-gray-700 hover:bg-gray-50"
                  >
                    <td className="py-2 pr-4 font-medium text-brand-700">{s.sales_code}</td>
                    <td className="py-2 pr-4">{s.type}</td>
                    <td className="py-2 pr-4">{s.status}</td>
                    <td className="py-2 pr-4">{new Date(s.created_at).toLocaleString()}</td>
                    <td className="py-2 pr-4 text-right">L {Number(s.total).toFixed(2)}</td>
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
            <p className="text-sm font-semibold text-gray-900">Detalle de venta</p>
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
                  <span className="text-gray-500">Código:</span> {detail.sales_code}
                </p>
                <p>
                  <span className="text-gray-500">Cliente:</span> {detail.customer_name}
                </p>
                <p>
                  <span className="text-gray-500">Tipo:</span> {detail.type}
                </p>
                <p>
                  <span className="text-gray-500">Estado:</span> {detail.status}
                </p>
                <p>
                  <span className="text-gray-500">Fecha:</span>{" "}
                  {new Date(detail.created_at).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs font-medium text-gray-700">Ítems</p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500">
                      <th className="pb-1 pr-4">Producto</th>
                      <th className="pb-1 pr-4 text-right">Cant.</th>
                      <th className="pb-1 pr-4 text-right">Precio</th>
                      <th className="pb-1 pr-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-100 text-gray-700">
                        <td className="py-1 pr-4">{item.product_name}</td>
                        <td className="py-1 pr-4 text-right">{item.quantity}</td>
                        <td className="py-1 pr-4 text-right">L {item.price.toFixed(2)}</td>
                        <td className="py-1 pr-4 text-right">L {item.sub_total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <p className="mb-1 text-xs font-medium text-gray-700">Pagos</p>
                {detail.payments.length === 0 ? (
                  <p className="text-sm text-gray-500">Sin pagos registrados.</p>
                ) : (
                  <div className="space-y-1">
                    {detail.payments.map((p, idx) => (
                      <div key={idx} className="flex justify-between text-sm text-gray-700">
                        <span>
                          {p.method}
                          {p.reference ? ` · ref: ${p.reference}` : ""}
                        </span>
                        <span>
                          L {p.amount.toFixed(2)}
                          {p.change_due > 0 ? ` (cambio L ${p.change_due.toFixed(2)})` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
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
                    <span>L {detail.discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">ISV</span>
                    <span>L {detail.iva.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Propina</span>
                    <span>L {detail.tip_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-gray-900">
                    <span>Total</span>
                    <span>L {detail.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-1 text-xs font-medium text-gray-700">Factura</p>
                {detail.invoice ? (
                  <p className="text-sm text-gray-700">
                    {detail.invoice.invoice_number} · {detail.invoice.status}
                  </p>
                ) : (
                  <p className="text-sm text-gray-500">Esta venta no generó factura fiscal.</p>
                )}
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
