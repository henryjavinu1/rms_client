"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { useAuthStore } from "@/rms/auth/auth.store";
import { CobrarPanel } from "@/rms/facturacion/CobrarPanel";
import type { RegisterSaleResult } from "@/rms/facturacion/facturacion.types";
import { ACTIVE_BRANCH_ID } from "./constants";
import {
  addOrderItem,
  createOrder,
  fetchOrder,
  mergeTables,
  moveTable,
  requestAccount,
  sendOrderToKitchen,
} from "./orders.service";
import type { OrderFull } from "./orders.types";
import { ProductPicker } from "./ProductPicker";
import { TableStatusPill } from "./TableStatusPill";
import type { TableFloorRow } from "./tables.types";

export function OrderPanel({
  table,
  otherTables,
  idCashRegisterSession,
  onClose,
  onFloorChanged,
}: {
  table: TableFloorRow;
  otherTables: TableFloorRow[];
  idCashRegisterSession: string | null;
  onClose: () => void;
  onFloorChanged: () => void;
}) {
  const user = useAuthStore((s) => s.user);

  const [idOrder, setIdOrder] = useState<string | null>(table.id_order);
  const [order, setOrder] = useState<OrderFull | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [guests, setGuests] = useState(2);
  const [opening, setOpening] = useState(false);

  const [showPicker, setShowPicker] = useState(false);
  const [showMovePicker, setShowMovePicker] = useState(false);
  const [showSendConfirm, setShowSendConfirm] = useState(false);
  const [showCobrar, setShowCobrar] = useState(false);
  const [busy, setBusy] = useState(false);

  async function loadOrder(id: string) {
    setLoading(true);
    setError(null);
    try {
      setOrder(await fetchOrder(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar la orden.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setIdOrder(table.id_order);
    if (table.id_order) {
      loadOrder(table.id_order);
    } else {
      setOrder(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table.id_table, table.id_order]);

  async function handleOpenTable() {
    setOpening(true);
    setActionError(null);
    try {
      const newId = await createOrder({
        idBranch: ACTIVE_BRANCH_ID,
        orderType: "MESA",
        idTable: table.id_table,
        idWaiter: user?.id_user,
        guests,
      });
      setIdOrder(newId);
      onFloorChanged();
      await loadOrder(newId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo abrir la mesa.");
    } finally {
      setOpening(false);
    }
  }

  async function handleAddItem(productId: string, quantity: number, modifierIds: string[]) {
    if (!idOrder) return;
    setBusy(true);
    setActionError(null);
    try {
      await addOrderItem(idOrder, {
        idProduct: productId,
        quantity,
        modifierIds: modifierIds.length > 0 ? modifierIds : undefined,
      });
      setShowPicker(false);
      await loadOrder(idOrder);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo agregar el ítem.");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmSend() {
    if (!idOrder) return;
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      const result = await sendOrderToKitchen(idOrder);
      setNotice(`${result.o_items_sent} ítem(s) enviados a cocina.`);
      setShowSendConfirm(false);
      await loadOrder(idOrder);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo enviar a cocina.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestAccount() {
    if (!idOrder) return;
    setBusy(true);
    setActionError(null);
    try {
      await requestAccount(idOrder);
      await loadOrder(idOrder);
      onFloorChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo pedir la cuenta.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCobrarSuccess(result: RegisterSaleResult) {
    setShowCobrar(false);
    const parts = [`Venta ${result.o_sales_code} registrada.`];
    const changeDue = Number(result.o_change_due);
    if (changeDue > 0) parts.push(`Cambio: L ${changeDue.toFixed(2)}.`);
    if (result.o_invoice_number) parts.push(`Factura ${result.o_invoice_number}.`);
    setNotice(parts.join(" "));
    onFloorChanged();
    if (idOrder) await loadOrder(idOrder);
  }

  async function handleMoveOrMerge(target: TableFloorRow) {
    if (!idOrder) return;
    setBusy(true);
    setActionError(null);
    try {
      if (target.id_order) {
        await mergeTables({ idOrderOrigin: idOrder, idOrderDestination: target.id_order });
      } else {
        await moveTable(idOrder, { toTable: target.id_table });
      }
      setShowMovePicker(false);
      onFloorChanged();
      onClose();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "No se pudo mover ni unir la mesa.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="sticky top-6">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-900">
            Mesa {table.number}
            {table.name ? ` · ${table.name}` : ""}
          </p>
          <p className="text-xs text-gray-500">{table.area_name}</p>
        </div>
        <button onClick={onClose} className="text-sm text-gray-400 hover:text-gray-700">
          Cerrar
        </button>
      </div>

      {!idOrder ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">Mesa disponible — capacidad {table.capacity}.</p>
          <label className="block text-sm font-medium text-gray-700">Comensales</label>
          <input
            type="number"
            min={1}
            max={table.capacity}
            value={guests}
            onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))}
            className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          {actionError ? <p className="text-sm text-red-700">{actionError}</p> : null}
          <Button
            onClick={handleOpenTable}
            disabled={opening}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {opening ? "Abriendo…" : "Abrir mesa"}
          </Button>
        </div>
      ) : loading ? (
        <p className="text-sm text-gray-500">Cargando orden…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : order ? (
        <div className="space-y-4">
          <p className="text-xs text-gray-500">
            Orden #{order.order_number} · {order.waiter_nick ?? "—"} · {order.guests ?? "—"} comensales
          </p>

          {order.status === "CUENTA_SOLICITADA" ? (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
              Cuenta solicitada
            </p>
          ) : null}

          <div className="space-y-2">
            {order.items.length === 0 ? (
              <p className="text-sm text-gray-500">Todavía no hay ítems en esta orden.</p>
            ) : (
              order.items.map((item) => (
                <div
                  key={item.id_order_item}
                  className="flex items-center justify-between rounded-md border border-gray-100 px-3 py-2 text-sm"
                >
                  <div>
                    <span className="font-medium text-gray-900">
                      {item.quantity}× {item.product_name}
                    </span>
                    <p className="text-xs text-gray-500">{item.kitchen_status}</p>
                  </div>
                  <span className="text-gray-700">L {item.unit_price.toFixed(2)}</span>
                </div>
              ))
            )}
          </div>

          {showPicker ? (
            <ProductPicker
              onPick={(p, qty, modifierIds) => handleAddItem(p.id_product, qty, modifierIds)}
              onCancel={() => setShowPicker(false)}
            />
          ) : null}

          <div className="space-y-1 border-t border-gray-100 pt-3 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>L {order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Impuesto</span>
              <span>L {order.tax_amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-900">
              <span>Total</span>
              <span>L {order.total.toFixed(2)}</span>
            </div>
          </div>

          {actionError ? <p className="text-sm text-red-700">{actionError}</p> : null}
          {notice ? <p className="text-sm text-green-700">{notice}</p> : null}

          {showMovePicker ? (
            <div className="space-y-2 rounded-md border border-gray-200 p-3">
              <p className="text-xs font-medium text-gray-700">
                Elegí una mesa disponible para mover, u ocupada para unir:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {otherTables.map((t) => (
                  <button
                    key={t.id_table}
                    type="button"
                    disabled={busy}
                    onClick={() => handleMoveOrMerge(t)}
                    className="flex items-center justify-between rounded-md border border-gray-200 px-2 py-1.5 text-xs hover:border-brand-400 disabled:opacity-60"
                  >
                    <span>Mesa {t.number}</span>
                    <TableStatusPill status={t.status} />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowMovePicker(false)}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Cancelar
              </button>
            </div>
          ) : null}

          {showSendConfirm ? (
            (() => {
              const pending = order.items.filter((i) => i.kitchen_status === "PENDIENTE_ENVIO");
              const byStation = pending.reduce<Record<string, typeof pending>>((acc, item) => {
                (acc[item.station_name] ??= []).push(item);
                return acc;
              }, {});
              return (
                <div className="space-y-2 rounded-md border border-gray-200 p-3">
                  <p className="text-xs font-medium text-gray-700">Confirmar envío a cocina</p>
                  {pending.length === 0 ? (
                    <p className="text-sm text-gray-500">No hay ítems pendientes de enviar.</p>
                  ) : (
                    Object.entries(byStation).map(([station, items]) => (
                      <div key={station}>
                        <p className="text-xs font-semibold uppercase text-gray-500">{station}</p>
                        {items.map((item) => (
                          <p key={item.id_order_item} className="text-sm text-gray-700">
                            {item.quantity}× {item.product_name}
                          </p>
                        ))}
                      </div>
                    ))
                  )}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      onClick={handleConfirmSend}
                      disabled={busy || pending.length === 0}
                      className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                    >
                      Confirmar envío
                    </Button>
                    <Button type="button" onClick={() => setShowSendConfirm(false)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              );
            })()
          ) : null}

          {showCobrar && idCashRegisterSession ? (
            <CobrarPanel
              idOrder={idOrder}
              idCashRegisterSession={idCashRegisterSession}
              order={order}
              onSuccess={handleCobrarSuccess}
              onCancel={() => setShowCobrar(false)}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => setShowPicker(true)}
                disabled={busy || showPicker}
              >
                Agregar ítems
              </Button>
              {order.status === "ABIERTA" ? (
                <Button onClick={handleRequestAccount} disabled={busy}>
                  Pre-cuenta
                </Button>
              ) : null}
              <Button
                type="button"
                onClick={() => setShowMovePicker((v) => !v)}
                disabled={busy || otherTables.length === 0}
              >
                Mover / unir
              </Button>
              <Button
                type="button"
                onClick={() => setShowSendConfirm(true)}
                disabled={busy || order.items.length === 0}
              >
                Enviar a cocina
              </Button>
              {order.items.length > 0 &&
              (order.status === "ABIERTA" || order.status === "CUENTA_SOLICITADA") ? (
                <Button
                  type="button"
                  onClick={() => setShowCobrar(true)}
                  disabled={busy || !idCashRegisterSession}
                  title={!idCashRegisterSession ? "Necesita una caja abierta" : undefined}
                  className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  Cobrar
                </Button>
              ) : null}
            </div>
          )}

          <p className="text-xs text-gray-400">
            Dividir cuenta todavía no está conectado.
          </p>
        </div>
      ) : null}
    </Card>
  );
}
