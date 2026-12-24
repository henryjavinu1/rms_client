"use client";

import { useEffect, useState } from "react";
import { Card } from "@/rms/components/ui/Card";
import { fetchActiveProducts } from "@/rms/catalog/products.service";
import type { ProductRow } from "@/rms/catalog/products.types";
import { fetchKardex, fetchProductStockDetail, fetchSummaryCounters } from "./inventario.service";
import type { KardexEntry, ProductStockDetail, StockSummaryCounters } from "./inventario.types";

const INDICATOR_CLASSES: Record<ProductStockDetail["indicator"], string> = {
  ROJO: "bg-red-100 text-red-700",
  AMARILLO: "bg-amber-100 text-amber-700",
  VERDE: "bg-green-100 text-green-700",
};

export function ExistenciasTab() {
  const [counters, setCounters] = useState<StockSummaryCounters | null>(null);
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [selected, setSelected] = useState<ProductRow | null>(null);
  const [detail, setDetail] = useState<ProductStockDetail | null>(null);
  const [kardex, setKardex] = useState<KardexEntry[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSummaryCounters().then(setCounters);
  }, []);

  useEffect(() => {
    fetchActiveProducts({ name: search || undefined }).then(setProducts);
  }, [search]);

  async function selectProduct(p: ProductRow) {
    setSelected(p);
    setLoadingDetail(true);
    setError(null);
    try {
      const [d, k] = await Promise.all([
        fetchProductStockDetail(p.id_product),
        fetchKardex(p.id_product),
      ]);
      setDetail(d);
      setKardex(k);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el stock.");
    } finally {
      setLoadingDetail(false);
    }
  }

  return (
    <div className="space-y-4">
      {counters ? (
        <div className="flex gap-4">
          <Card className="flex-1">
            <p className="text-xs text-gray-500">Productos</p>
            <p className="text-lg font-bold text-gray-900">{counters.total_products}</p>
          </Card>
          <Card className="flex-1">
            <p className="text-xs text-gray-500">Bajo mínimo</p>
            <p className="text-lg font-bold text-amber-700">{counters.low_stock_count}</p>
          </Card>
          <Card className="flex-1">
            <p className="text-xs text-gray-500">Agotados</p>
            <p className="text-lg font-bold text-red-700">{counters.out_of_stock_count}</p>
          </Card>
        </div>
      ) : null}

      <div className="flex gap-4">
        <Card className="w-72 shrink-0">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto…"
            className="mb-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <div className="max-h-96 space-y-1 overflow-y-auto">
            {products.map((p) => (
              <button
                key={p.id_product}
                onClick={() => selectProduct(p)}
                className={`w-full rounded-md border px-3 py-2 text-left text-sm hover:border-brand-400 ${
                  selected?.id_product === p.id_product ? "border-brand-600" : "border-gray-200"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex-1">
          {!selected ? (
            <p className="text-sm text-gray-500">Elegí un producto para ver su stock.</p>
          ) : loadingDetail ? (
            <p className="text-sm text-gray-500">Cargando…</p>
          ) : error ? (
            <p className="text-sm text-red-700">{error}</p>
          ) : detail ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-900">{detail.name}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${INDICATOR_CLASSES[detail.indicator]}`}
                >
                  {detail.indicator}
                </span>
              </div>
              <p className="text-sm text-gray-700">
                Existencia total: <strong>{detail.total_quantity}</strong> · Mínimo:{" "}
                {detail.minimum_stock}
              </p>

              {detail.by_location.length === 0 ? (
                <p className="text-sm text-gray-500">Sin existencias registradas todavía.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-gray-500">
                      <th className="py-1">Almacén</th>
                      <th className="py-1">Cantidad</th>
                      <th className="py-1">Mínimo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.by_location.map((loc, i) => (
                      <tr key={i} className="border-t border-gray-100">
                        <td className="py-1">{loc.id_warehouse}</td>
                        <td className="py-1">{loc.quantity}</td>
                        <td className="py-1">{loc.minimum_stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <p className="text-xs font-semibold uppercase text-gray-500">Kardex</p>
              {kardex.length === 0 ? (
                <p className="text-sm text-gray-500">Sin movimientos todavía.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-gray-500">
                      <th className="py-1">Fecha</th>
                      <th className="py-1">Tipo</th>
                      <th className="py-1">Dir.</th>
                      <th className="py-1">Cantidad</th>
                      <th className="py-1">Costo total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kardex.map((k) => (
                      <tr key={k.id_inventory_movement} className="border-t border-gray-100">
                        <td className="py-1">{new Date(k.created_at).toLocaleDateString()}</td>
                        <td className="py-1">{k.type}</td>
                        <td className="py-1">{k.direction}</td>
                        <td className="py-1">{k.quantity}</td>
                        <td className="py-1">
                          {k.total_cost != null ? `L ${Number(k.total_cost).toFixed(2)}` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
