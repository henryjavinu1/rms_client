"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { fetchStations } from "@/rms/catalog/stations.service";
import type { StationRow } from "@/rms/catalog/stations.types";
import {
  advanceItemStatus,
  fetchKitchenMonitor,
  fetchTicketsByStation,
  recoverItem,
} from "@/rms/cocina/cocina.service";
import type { KitchenMonitor, KitchenTicketItem } from "@/rms/cocina/cocina.types";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";

const NEXT_STATUS: Record<string, "PREPARANDO" | "LISTO" | null> = {
  ENVIADO: "PREPARANDO",
  PREPARANDO: "LISTO",
  LISTO: null,
};

export default function CocinaPage() {
  const [stations, setStations] = useState<StationRow[]>([]);
  const [activeStation, setActiveStation] = useState<string | null>(null);
  const [monitor, setMonitor] = useState<KitchenMonitor | null>(null);
  const [tickets, setTickets] = useState<KitchenTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyItem, setBusyItem] = useState<string | null>(null);

  async function loadStationsAndMonitor() {
    setLoading(true);
    setError(null);
    try {
      const [stationsData, monitorData] = await Promise.all([
        fetchStations(),
        fetchKitchenMonitor(ACTIVE_BRANCH_ID),
      ]);
      setStations(stationsData);
      setMonitor(monitorData);
      setActiveStation((prev) => prev ?? stationsData[0]?.id_station ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar la cocina.");
    } finally {
      setLoading(false);
    }
  }

  async function loadTickets(idStation: string) {
    try {
      setTickets(await fetchTicketsByStation(idStation));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar la comanda.");
    }
  }

  useEffect(() => {
    loadStationsAndMonitor();
  }, []);

  useEffect(() => {
    if (activeStation) loadTickets(activeStation);
  }, [activeStation]);

  async function handleAdvance(item: KitchenTicketItem) {
    const next = NEXT_STATUS[item.kitchen_status];
    if (!next || !activeStation) return;
    setBusyItem(item.id_order_item);
    try {
      await advanceItemStatus(item.id_order_item, next);
      await loadTickets(activeStation);
      setMonitor(await fetchKitchenMonitor(ACTIVE_BRANCH_ID));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo avanzar el estado.");
    } finally {
      setBusyItem(null);
    }
  }

  async function handleRecover(item: KitchenTicketItem) {
    if (!activeStation) return;
    setBusyItem(item.id_order_item);
    try {
      await recoverItem(item.id_order_item);
      await loadTickets(activeStation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo recuperar el ítem.");
    } finally {
      setBusyItem(null);
    }
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Cocina</h1>
        <p className="mt-1 text-sm text-gray-500">Monitor de comandas por estación</p>
      </div>

      {monitor ? (
        <div className="mb-4 flex gap-6">
          <div>
            <p className="text-lg font-bold text-gray-900">{monitor.pending_count}</p>
            <p className="text-xs text-gray-500">Pendientes</p>
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">{monitor.preparing_count}</p>
            <p className="text-xs text-gray-500">En preparación</p>
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">{monitor.ready_count}</p>
            <p className="text-xs text-gray-500">Listos</p>
          </div>
          <div>
            <p className="text-lg font-bold text-red-600">{monitor.late_count}</p>
            <p className="text-xs text-gray-500">Atrasados</p>
          </div>
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : stations.length === 0 ? (
        <Card className="max-w-md">
          <p className="text-sm text-gray-700">
            No hay estaciones configuradas — creá una desde Menú/Configuración.
          </p>
        </Card>
      ) : (
        <>
          {stations.length > 1 ? (
            <div className="mb-4 flex gap-2">
              {stations.map((s) => (
                <button
                  key={s.id_station}
                  onClick={() => setActiveStation(s.id_station)}
                  className={`rounded-full px-3 py-1 text-sm font-medium ${
                    activeStation === s.id_station
                      ? "bg-brand-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          ) : null}

          {tickets.length === 0 ? (
            <Card>
              <p className="text-sm text-gray-500">No hay comandas en esta estación.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tickets.map((item) => (
                <Card
                  key={item.id_order_item}
                  className={item.color === "red" ? "border-red-400 bg-red-50" : undefined}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">
                      {item.order_type === "MESA" && item.table_number
                        ? `Mesa ${item.table_number}`
                        : `Orden #${item.order_number}`}
                    </span>
                    <span className="text-xs text-gray-500">{item.minutes_elapsed} min</span>
                  </div>
                  <p className="text-sm text-gray-700">
                    {item.quantity}× {item.product_name}
                  </p>
                  {item.modifiers.length > 0 ? (
                    <p className="text-xs text-gray-500">
                      {item.modifiers.map((m) => m.name).join(", ")}
                    </p>
                  ) : null}
                  {item.notes ? (
                    <p className="text-xs italic text-gray-500">{item.notes}</p>
                  ) : null}
                  <p className="mt-1 text-xs font-medium uppercase text-gray-500">
                    {item.kitchen_status}
                  </p>
                  <div className="mt-2 flex gap-2">
                    {NEXT_STATUS[item.kitchen_status] ? (
                      <Button
                        type="button"
                        onClick={() => handleAdvance(item)}
                        disabled={busyItem === item.id_order_item}
                        className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                      >
                        {NEXT_STATUS[item.kitchen_status] === "PREPARANDO"
                          ? "Empezar"
                          : "Marcar listo"}
                      </Button>
                    ) : null}
                    <button
                      onClick={() => handleRecover(item)}
                      disabled={busyItem === item.id_order_item}
                      className="text-xs text-gray-400 hover:text-gray-700"
                    >
                      Recuperar
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
