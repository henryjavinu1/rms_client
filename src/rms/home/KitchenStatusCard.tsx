"use client";

import { useEffect, useState } from "react";
import { Card } from "@/rms/components/ui/Card";
import { fetchKitchenMonitor } from "@/rms/cocina/cocina.service";
import type { KitchenMonitor } from "@/rms/cocina/cocina.types";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";

export function KitchenStatusCard() {
  const [monitor, setMonitor] = useState<KitchenMonitor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchKitchenMonitor(ACTIVE_BRANCH_ID);
        if (active) setMonitor(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "No se pudo cargar la cocina.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const pending = Number(monitor?.pending_count ?? 0);
  const preparing = Number(monitor?.preparing_count ?? 0);
  const ready = Number(monitor?.ready_count ?? 0);
  const late = Number(monitor?.late_count ?? 0);
  const inProgress = pending + preparing + ready;

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Cocina</p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-600">No se pudo cargar: {error}</p>
      ) : (
        <div className="flex gap-4">
          <div>
            <p className="text-lg font-bold text-gray-900">{inProgress}</p>
            <p className="text-xs text-gray-500">En curso</p>
          </div>
          <div>
            <p className="text-lg font-bold text-red-600">{late}</p>
            <p className="text-xs text-gray-500">Atrasadas (+20 min)</p>
          </div>
          <div>
            <p className="text-lg font-bold text-green-700">{ready}</p>
            <p className="text-xs text-gray-500">Listos para servir</p>
          </div>
        </div>
      )}
    </Card>
  );
}
