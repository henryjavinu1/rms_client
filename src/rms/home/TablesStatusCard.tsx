"use client";

import { useEffect, useState } from "react";
import { Card } from "@/rms/components/ui/Card";
import { fetchTablesFloor } from "@/rms/tables/tables.service";
import type { TableFloorRow, TableStatus } from "@/rms/tables/tables.types";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { StatusPill } from "./StatusPill";

const STATUS_LABEL: Record<TableStatus, string> = {
  DISPONIBLE: "Disponible",
  OCUPADA: "Ocupada",
  RESERVADA: "Reservada",
  LIMPIEZA: "Limpieza",
  FUERA_DE_SERVICIO: "Fuera de servicio",
};

const STATUS_TONE: Record<TableStatus, "available" | "occupied" | "reserved" | "cleaning" | "closed"> = {
  DISPONIBLE: "available",
  OCUPADA: "occupied",
  RESERVADA: "reserved",
  LIMPIEZA: "cleaning",
  FUERA_DE_SERVICIO: "closed",
};

function formatElapsed(openedAt: string | null): string {
  if (!openedAt) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(openedAt).getTime()) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}

function formatTotal(total: string | null): string {
  const n = Number(total ?? 0);
  return `L ${n.toFixed(2)}`;
}

export function TablesStatusCard() {
  const [tables, setTables] = useState<TableFloorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchTablesFloor(ACTIVE_BRANCH_ID);
        if (active) setTables(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "No se pudo cargar el salón.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const summary = (Object.keys(STATUS_LABEL) as TableStatus[])
    .map((status) => ({
      status,
      count: tables.filter((t) => t.status === status).length,
    }))
    .filter((s) => s.count > 0);

  const attention = tables
    .filter((t) => t.status === "OCUPADA")
    .sort((a, b) => (a.opened_at ?? "").localeCompare(b.opened_at ?? ""))
    .slice(0, 6);

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Salón</p>
        <span className="text-xs text-gray-500">{tables.length} mesas</span>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-600">No se pudo cargar: {error}</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {summary.map((s) => (
              <StatusPill key={s.status} tone={STATUS_TONE[s.status]}>
                {STATUS_LABEL[s.status]} ({s.count})
              </StatusPill>
            ))}
          </div>

          <div className="space-y-2">
            {attention.length === 0 ? (
              <p className="text-sm text-gray-500">No hay mesas ocupadas.</p>
            ) : (
              attention.map((t) => (
                <div
                  key={t.id_table}
                  className="flex items-center justify-between rounded-md border border-gray-100 px-3 py-2 text-sm"
                >
                  <div>
                    <span className="font-medium text-gray-900">
                      Mesa {t.number}
                    </span>{" "}
                    <span className="text-gray-500">
                      {t.guests ?? 0} pers. · {t.waiter_nick ?? "Sin mesero"} ·{" "}
                      {formatElapsed(t.opened_at)} · {formatTotal(t.total)}
                    </span>
                  </div>
                  <StatusPill tone="occupied">Ocupada</StatusPill>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </Card>
  );
}
