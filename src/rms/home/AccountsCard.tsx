"use client";

import { useEffect, useState } from "react";
import { Card } from "@/rms/components/ui/Card";
import { fetchSales } from "@/rms/reportes/reportes.service";
import type { SaleRow } from "@/rms/reportes/reportes.types";

function formatAmount(total: number): string {
  return `L ${total.toFixed(2)}`;
}

export function AccountsCard() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchSales({ status: "PAGO_PARCIAL", limit: 10 });
        if (active) setSales(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "No se pudieron cargar las cuentas por cobrar.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const totalPending = sales.reduce((sum, s) => sum + Number(s.total ?? 0), 0);

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Cuentas por cobrar</p>
        {!loading && !error ? (
          <span className="text-lg font-bold text-green-700">{formatAmount(totalPending)}</span>
        ) : null}
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-600">No se pudo cargar: {error}</p>
      ) : sales.length === 0 ? (
        <p className="text-sm text-gray-500">No hay cuentas pendientes de cobro.</p>
      ) : (
        <div className="space-y-2">
          {sales.map((s) => (
            <div
              key={s.id_sale}
              className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm"
            >
              <div>
                <span className="font-medium text-gray-900">{s.sales_code}</span>{" "}
                <span className="text-gray-500">· Pago parcial · {s.type}</span>
              </div>
              <span className="font-semibold text-gray-900">{formatAmount(Number(s.total))}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
