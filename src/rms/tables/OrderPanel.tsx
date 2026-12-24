"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { useAuthStore } from "@/rms/auth/auth.store";
import { ACTIVE_BRANCH_ID } from "./constants";
import { addOrderItem, createOrder, fetchOrder, requestAccount, sendOrderToKitchen } from "./orders.service";
import type { OrderFull } from "./orders.types";
import { ProductPicker } from "./ProductPicker";
import type { TableFloorRow } from "./tables.types";

export function OrderPanel({
  table,
  onClose,
  onFloorChanged,
}: {
  table: TableFloorRow;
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

  async function handleAddItem(productId: string, quantity: number) {
    if (!idOrder) return;
    setBusy(true);
    setActionError(null);
    try {
      await addOrderItem(idOrder, { idProduct: productId, quantity });
      setShowPicker(false);
      await loadOrder(idOrder);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "No se pudo agregar el ítem.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSendToKitchen() {
    if (!idOrder) return;
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      const result = await sendOrderToKitchen(idOrder);
      setNotice(`${result.o_items_sent} ítem(s) enviados a cocina.`);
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
            <ProductPicker onPick={(p, qty) => handleAddItem(p.id_product, qty)} onCancel={() => setShowPicker(false)} />
          ) : (
            <Button type="button" onClick={() => setShowPicker(true)} disabled={busy}>
              + Agregar ítem
            </Button>
          )}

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

          <div className="flex gap-2">
            <Button onClick={handleSendToKitchen} disabled={busy || order.items.length === 0}>
              Enviar a cocina
            </Button>
            {order.status === "ABIERTA" ? (
              <Button
                onClick={handleRequestAccount}
                disabled={busy}
                className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
              >
                Pedir la cuenta
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
