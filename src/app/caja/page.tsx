"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import {
  fetchActiveSession,
  fetchCashRegisters,
} from "@/rms/cashier/cashRegisters.service";
import type { CashRegisterRow } from "@/rms/cashier/cashRegisters.types";
import {
  closeSession,
  createClosure,
  createExpenseCategory,
  createMovement,
  fetchExpectedAmount,
  fetchExpenseCategories,
  fetchMovements,
  fetchPendingBeforeClose,
  fetchSalesByPaymentMethod,
  forceCloseSession,
} from "@/rms/caja/caja.service";
import type {
  CashMovement,
  ExpenseCategory,
  PendingOrder,
  SalesByPaymentMethod,
} from "@/rms/caja/caja.types";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";

export default function CajaPage() {
  const [registers, setRegisters] = useState<CashRegisterRow[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [expected, setExpected] = useState(0);
  const [pending, setPending] = useState<PendingOrder[]>([]);
  const [salesByMethod, setSalesByMethod] = useState<SalesByPaymentMethod[]>([]);
  const [movements, setMovements] = useState<CashMovement[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);

  const [movType, setMovType] = useState<"INGRESO" | "EGRESO">("EGRESO");
  const [movAmount, setMovAmount] = useState("");
  const [movDescription, setMovDescription] = useState("");
  const [movCategory, setMovCategory] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [movBusy, setMovBusy] = useState(false);
  const [movError, setMovError] = useState<string | null>(null);
  const [movNotice, setMovNotice] = useState<string | null>(null);

  const [cashCounted, setCashCounted] = useState("");
  const [closeObservations, setCloseObservations] = useState("");
  const [closeBusy, setCloseBusy] = useState(false);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [closeNotice, setCloseNotice] = useState<string | null>(null);

  const [forceReason, setForceReason] = useState("");
  const [showForceClose, setShowForceClose] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const registersData = await fetchCashRegisters(ACTIVE_BRANCH_ID);
      setRegisters(registersData);
      const openRegister = registersData.find((r) => r.has_open_session);
      if (!openRegister) {
        setSessionId(null);
        return;
      }
      const session = await fetchActiveSession(openRegister.id_cash_register);
      const sid = session?.id_cash_register_session ?? null;
      setSessionId(sid);
      if (sid) {
        const [expectedData, pendingData, salesData, movementsData, categoriesData] =
          await Promise.all([
            fetchExpectedAmount(sid),
            fetchPendingBeforeClose(sid),
            fetchSalesByPaymentMethod(sid),
            fetchMovements(sid),
            fetchExpenseCategories(),
          ]);
        setExpected(expectedData);
        setPending(pendingData);
        setSalesByMethod(salesData);
        setMovements(movementsData);
        setCategories(categoriesData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar la caja.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateCategory() {
    if (!newCategoryName.trim()) return;
    try {
      const id = await createExpenseCategory(newCategoryName.trim());
      setNewCategoryName("");
      setCategories(await fetchExpenseCategories());
      setMovCategory(id);
    } catch (err) {
      setMovError(err instanceof Error ? err.message : "No se pudo crear la categoría.");
    }
  }

  async function handleCreateMovement() {
    if (!sessionId) return;
    setMovBusy(true);
    setMovError(null);
    setMovNotice(null);
    try {
      await createMovement({
        type: movType,
        amount: Number(movAmount),
        descriptions: movDescription.trim(),
        idCashRegisterSession: sessionId,
        idExpenseCategory: movCategory || undefined,
      });
      setMovAmount("");
      setMovDescription("");
      setMovNotice("Movimiento registrado.");
      const [expectedData, movementsData] = await Promise.all([
        fetchExpectedAmount(sessionId),
        fetchMovements(sessionId),
      ]);
      setExpected(expectedData);
      setMovements(movementsData);
    } catch (err) {
      setMovError(err instanceof Error ? err.message : "No se pudo registrar el movimiento.");
    } finally {
      setMovBusy(false);
    }
  }

  async function handleClose() {
    if (!sessionId) return;
    setCloseBusy(true);
    setCloseError(null);
    setCloseNotice(null);
    try {
      await createClosure({
        idCashRegisterSession: sessionId,
        cashCounted: Number(cashCounted),
        observations: closeObservations.trim() || undefined,
      });
      const message = await closeSession(sessionId, {
        closingAmount: Number(cashCounted),
        observations: closeObservations.trim() || undefined,
      });
      setCloseNotice(message);
      await loadAll();
    } catch (err) {
      setCloseError(err instanceof Error ? err.message : "No se pudo cerrar la caja.");
    } finally {
      setCloseBusy(false);
    }
  }

  async function handleForceClose() {
    if (!sessionId) return;
    setCloseBusy(true);
    setCloseError(null);
    setCloseNotice(null);
    try {
      const message = await forceCloseSession(sessionId, {
        closingAmount: Number(cashCounted) || 0,
        reason: forceReason.trim(),
      });
      setCloseNotice(message);
      setShowForceClose(false);
      await loadAll();
    } catch (err) {
      setCloseError(err instanceof Error ? err.message : "No se pudo forzar el cierre.");
    } finally {
      setCloseBusy(false);
    }
  }

  const difference = (Number(cashCounted) || 0) - expected;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Caja</h1>
        <p className="mt-1 text-sm text-gray-500">Arqueo, gastos y cierre de sesión</p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : !sessionId ? (
        <Card className="max-w-md">
          <p className="text-sm text-gray-700">
            {registers.length === 0
              ? "No hay cajas configuradas para esta sucursal."
              : "No hay sesión de caja abierta. Abrila desde Mesas y Pedidos."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <p className="mb-3 text-sm font-semibold text-gray-900">Resumen de sesión</p>
            <div className="mb-3 flex gap-6 text-sm">
              <div>
                <p className="text-lg font-bold text-gray-900">L {expected.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Esperado en caja</p>
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{pending.length}</p>
                <p className="text-xs text-gray-500">Órdenes pendientes</p>
              </div>
            </div>

            <p className="mb-1 text-xs font-medium text-gray-700">Ventas por método de pago</p>
            {salesByMethod.length === 0 ? (
              <p className="mb-3 text-sm text-gray-500">Sin ventas en esta sesión.</p>
            ) : (
              <div className="mb-3 space-y-1">
                {salesByMethod.map((s) => (
                  <div
                    key={s.payment_method_name}
                    className="flex justify-between text-sm text-gray-700"
                  >
                    <span>
                      {s.payment_method_name} ({s.sale_count})
                    </span>
                    <span>L {Number(s.total_amount).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            {pending.length > 0 ? (
              <div className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <p className="mb-1 font-medium">
                  Órdenes pendientes — bloquean el cierre normal:
                </p>
                {pending.map((p) => (
                  <p key={p.order_number}>
                    #{p.order_number} · {p.order_type} · {p.status}
                  </p>
                ))}
              </div>
            ) : null}

            <p className="mb-1 text-xs font-medium text-gray-700">Movimientos</p>
            {movements.length === 0 ? (
              <p className="text-sm text-gray-500">Sin movimientos registrados.</p>
            ) : (
              <div className="space-y-1">
                {movements.map((m) => (
                  <div
                    key={m.id_cash_movements}
                    className="flex justify-between text-sm text-gray-700"
                  >
                    <span>
                      {m.movement_type} · {m.descriptions}
                    </span>
                    <span>L {Number(m.amount).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="space-y-4">
            <Card>
              <p className="mb-3 text-sm font-semibold text-gray-900">Registrar gasto/ingreso</p>
              <div className="space-y-2">
                <select
                  value={movType}
                  onChange={(e) => setMovType(e.target.value as "INGRESO" | "EGRESO")}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="EGRESO">Egreso (gasto)</option>
                  <option value="INGRESO">Ingreso</option>
                </select>
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={movAmount}
                  onChange={(e) => setMovAmount(e.target.value)}
                  placeholder="Monto"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  value={movDescription}
                  onChange={(e) => setMovDescription(e.target.value)}
                  placeholder="Descripción"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={movCategory}
                    onChange={(e) => setMovCategory(e.target.value)}
                    className="flex-1 rounded-md border border-gray-300 px-2 py-2 text-sm"
                  >
                    <option value="">Categoría (opcional)…</option>
                    {categories.map((c) => (
                      <option key={c.id_expense_category} value={c.id_expense_category}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nueva categoría…"
                    className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCategory}
                    className="text-xs text-brand-700 hover:underline"
                  >
                    + Crear
                  </button>
                </div>
                {movError ? <p className="text-sm text-red-700">{movError}</p> : null}
                {movNotice ? <p className="text-sm text-green-700">{movNotice}</p> : null}
                <Button
                  type="button"
                  onClick={handleCreateMovement}
                  disabled={movBusy || !movAmount || !movDescription.trim()}
                  className="w-full border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {movBusy ? "Registrando…" : "Registrar movimiento"}
                </Button>
              </div>
            </Card>

            <Card>
              <p className="mb-3 text-sm font-semibold text-gray-900">Cerrar caja (arqueo)</p>
              <div className="space-y-2">
                <label className="block text-xs font-medium text-gray-700">
                  Efectivo contado
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={cashCounted}
                  onChange={(e) => setCashCounted(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                <p
                  className={`text-sm ${
                    difference === 0
                      ? "text-gray-500"
                      : difference > 0
                        ? "text-green-700"
                        : "text-red-700"
                  }`}
                >
                  Diferencia vs. esperado: L {difference.toFixed(2)}
                </p>
                <input
                  value={closeObservations}
                  onChange={(e) => setCloseObservations(e.target.value)}
                  placeholder="Observaciones (motivo de diferencia, etc.)"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                {closeError ? <p className="text-sm text-red-700">{closeError}</p> : null}
                {closeNotice ? <p className="text-sm text-green-700">{closeNotice}</p> : null}

                {pending.length > 0 ? (
                  showForceClose ? (
                    <div className="space-y-2 rounded-md border border-red-200 bg-red-50 p-3">
                      <input
                        value={forceReason}
                        onChange={(e) => setForceReason(e.target.value)}
                        placeholder="Motivo del cierre forzado (obligatorio)"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                      <Button
                        type="button"
                        onClick={handleForceClose}
                        disabled={closeBusy || !forceReason.trim()}
                        className="w-full border-red-600 bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {closeBusy ? "Cerrando…" : "Confirmar cierre forzado"}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => setShowForceClose(true)}
                      className="w-full border-red-300 text-red-700"
                    >
                      Cierre forzado (hay pendientes)
                    </Button>
                  )
                ) : (
                  <Button
                    type="button"
                    onClick={handleClose}
                    disabled={closeBusy || !cashCounted}
                    className="w-full border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    {closeBusy ? "Cerrando…" : "Registrar arqueo y cerrar caja"}
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
