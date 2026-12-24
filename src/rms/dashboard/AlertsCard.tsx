"use client";

import { useEffect, useState } from "react";
import { Card } from "@/rms/components/ui/Card";
import { fetchActiveSession, fetchCashRegisters } from "@/rms/cashier/cashRegisters.service";
import { fetchKitchenMonitor } from "@/rms/cocina/cocina.service";
import { fetchSummaryCounters } from "@/rms/inventario/inventario.service";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";

type AlertTone = "error" | "warning" | "success";

const toneClasses: Record<AlertTone, string> = {
  error: "border-red-500 bg-red-50 text-red-800",
  warning: "border-amber-400 bg-amber-50 text-amber-800",
  success: "border-green-400 bg-green-50 text-green-800",
};

interface Alert {
  tone: AlertTone;
  lead: string;
  rest: string;
}

// A cash register session open longer than this without closing is flagged.
const OPEN_SESSION_ALERT_HOURS = 12;

export function AlertsCard() {
  const [kitchenAlert, setKitchenAlert] = useState<Alert | null>(null);
  const [kitchenError, setKitchenError] = useState<string | null>(null);
  const [stockAlert, setStockAlert] = useState<Alert | null>(null);
  const [stockError, setStockError] = useState<string | null>(null);
  const [cashAlert, setCashAlert] = useState<Alert | null>(null);
  const [cashError, setCashError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const monitor = await fetchKitchenMonitor(ACTIVE_BRANCH_ID);
        if (!active) return;
        const late = Number(monitor?.late_count ?? 0);
        setKitchenAlert(
          late > 0
            ? { tone: "error", lead: `${late} comanda(s) atrasada(s)`, rest: "en Cocina (más de 20 min)" }
            : null,
        );
      } catch (err) {
        if (active) setKitchenError(err instanceof Error ? err.message : "No se pudo cargar cocina.");
      }
    })();

    (async () => {
      try {
        const counters = await fetchSummaryCounters();
        if (!active) return;
        const lowStock = Number(counters?.low_stock_count ?? 0);
        setStockAlert(
          lowStock > 0
            ? {
                tone: "warning",
                lead: `${lowStock} insumo(s) bajo mínimo`,
                rest: "revisar en Inventario",
              }
            : null,
        );
      } catch (err) {
        if (active) setStockError(err instanceof Error ? err.message : "No se pudo cargar inventario.");
      }
    })();

    (async () => {
      try {
        const registers = await fetchCashRegisters(ACTIVE_BRANCH_ID);
        if (!active) return;
        const openRegisters = registers.filter((r) => r.has_open_session);
        const sessions = await Promise.all(
          openRegisters.map(async (r) => ({
            register: r,
            session: await fetchActiveSession(r.id_cash_register),
          })),
        );
        if (!active) return;
        const now = Date.now();
        const stale = sessions.find(({ session }) => {
          if (!session) return false;
          const openedMs = new Date(session.opened_at).getTime();
          return (now - openedMs) / 36e5 > OPEN_SESSION_ALERT_HOURS;
        });
        if (stale?.session) {
          const openedAt = new Date(stale.session.opened_at);
          setCashAlert({
            tone: "error",
            lead: `${stale.register.name} abierta sin cierre`,
            rest: `desde ${openedAt.toLocaleString("es-HN", { dateStyle: "short", timeStyle: "short" })}`,
          });
        } else {
          setCashAlert(null);
        }
      } catch (err) {
        if (active) setCashError(err instanceof Error ? err.message : "No se pudo cargar caja.");
      }
    })();

    setLoading(false);

    return () => {
      active = false;
    };
  }, []);

  const alerts = [kitchenAlert, stockAlert, cashAlert].filter((a): a is Alert => a !== null);
  const errors = [kitchenError, stockError, cashError].filter((e): e is string => e !== null);

  return (
    <Card>
      <p className="mb-4 text-sm font-semibold text-gray-900">Alertas</p>
      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : (
        <div className="space-y-2">
          {alerts.length === 0 && errors.length === 0 ? (
            <p className="text-sm text-gray-500">Sin alertas por el momento.</p>
          ) : null}
          {alerts.map((alert, i) => (
            <div
              key={i}
              className={`rounded-md border-l-4 px-4 py-3 text-sm ${toneClasses[alert.tone]}`}
            >
              <span className="font-semibold">{alert.lead}</span> {alert.rest}
            </div>
          ))}
          {errors.map((message, i) => (
            <p key={i} className="text-sm text-red-600">
              No se pudo cargar una fuente de alertas: {message}
            </p>
          ))}
        </div>
      )}
    </Card>
  );
}
