"use client";

import { useEffect, useState } from "react";
import { Card } from "@/rms/components/ui/Card";
import { fetchTablesFloor } from "@/rms/tables/tables.service";
import type { TableFloorRow } from "@/rms/tables/tables.types";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";

function formatElapsed(openedAt: string | null): string {
  if (!openedAt) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(openedAt).getTime()) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}

export function ActiveOrdersCard() {
  const [orders, setOrders] = useState<TableFloorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchTablesFloor(ACTIVE_BRANCH_ID);
        if (active) setOrders(data.filter((t) => t.id_order));
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "No se pudieron cargar los pedidos.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Pedidos activos</p>
        <span className="text-xs text-gray-500">{orders.length} en curso</span>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-600">No se pudo cargar: {error}</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-gray-500">No hay pedidos activos.</p>
      ) : (
        <div className="space-y-2">
          {orders.map((o) => (
            <div
              key={o.id_order}
              className="flex items-center justify-between rounded-md border border-gray-100 px-3 py-2 text-sm"
            >
              <div>
                <span className="font-medium text-gray-900">Mesa {o.number}</span>{" "}
                <span className="text-gray-500">
                  · {o.guests ?? 0} pers. · {formatElapsed(o.opened_at)}
                </span>
              </div>
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                Ocupada
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
