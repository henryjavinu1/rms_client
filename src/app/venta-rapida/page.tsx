"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { useAuthStore } from "@/rms/auth/auth.store";
import {
  fetchActiveSession,
  fetchCashRegisters,
} from "@/rms/cashier/cashRegisters.service";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { CobrarPanel } from "@/rms/facturacion/CobrarPanel";
import type { RegisterSaleResult } from "@/rms/facturacion/facturacion.types";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import {
  addOrderItem,
  createOrder,
  fetchOrder,
  sendOrderToKitchen,
} from "@/rms/tables/orders.service";
import type { OrderFull } from "@/rms/tables/orders.types";
import { ProductPicker } from "@/rms/tables/ProductPicker";

export default function VentaRapidaPage() {
  const user = useAuthStore((s) => s.user);

  const [hasOpenSession, setHasOpenSession] = useState(false);
  const [idCashRegisterSession, setIdCashRegisterSession] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [idOrder, setIdOrder] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderFull | null>(null);
  const [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [showPicker, setShowPicker] = useState(false);
  const [showCobrar, setShowCobrar] = useState(false);

  async function loadSession() {
    setLoading(true);
    try {
      const registers = await fetchCashRegisters(ACTIVE_BRANCH_ID);
      const openRegister = registers.find((r) => r.has_open_session);
      setHasOpenSession(!!openRegister);
      if (openRegister) {
        const session = await fetchActiveSession(openRegister.id_cash_register);
        setIdCashRegisterSession(session?.id_cash_register_session ?? null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSession();
  }, []);

  async function loadOrder(id: string) {
    setOrder(await fetchOrder(id));
  }

  async function handleStart() {
    setStarting(true);
    setError(null);
    try {
      const newId = await createOrder({
        idBranch: ACTIVE_BRANCH_ID,
        orderType: "MOSTRADOR",
        idWaiter: user?.id_user,
      });
      setIdOrder(newId);
      await loadOrder(newId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar la venta.");
    } finally {
      setStarting(false);
    }
  }

  async function handleAddItem(productId: string, quantity: number, modifierIds: string[]) {
    if (!idOrder) return;
    setBusy(true);
    setError(null);
    try {
      await addOrderItem(idOrder, {
        idProduct: productId,
        quantity,
        modifierIds: modifierIds.length > 0 ? modifierIds : undefined,
      });
      setShowPicker(false);
      await loadOrder(idOrder);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo agregar el ítem.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSendToKitchen() {
    if (!idOrder) return;
    setBusy(true);
    setError(null);
    try {
      const result = await sendOrderToKitchen(idOrder);
      setNotice(`${result.o_items_sent} ítem(s) enviados a cocina.`);
      await loadOrder(idOrder);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar a cocina.");
    } finally {
      setBusy(false);
    }
  }

  function handleCobrarSuccess(result: RegisterSaleResult) {
    setShowCobrar(false);
    const parts = [`Venta ${result.o_sales_code} registrada.`];
    const changeDue = Number(result.o_change_due);
    if (changeDue > 0) parts.push(`Cambio: L ${changeDue.toFixed(2)}.`);
    setNotice(parts.join(" "));
    setIdOrder(null);
    setOrder(null);
  }

  const pendingToKitchen =
    order?.items.filter((i) => i.kitchen_status === "PENDIENTE_ENVIO") ?? [];

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Venta rápida</h1>
        <p className="mt-1 text-sm text-gray-500">Venta de mostrador</p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : !hasOpenSession ? (
        <Card className="max-w-md border-amber-300 bg-amber-50">
          <p className="text-sm text-amber-900">
            Necesita una sesión de caja abierta — abrila desde Mesas y Pedidos.
          </p>
        </Card>
      ) : !idOrder ? (
        <Card className="max-w-md">
          <Button
            onClick={handleStart}
            disabled={starting}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {starting ? "Iniciando…" : "+ Nueva venta"}
          </Button>
          {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
        </Card>
      ) : order ? (
        <Card className="max-w-md space-y-3">
          <div className="space-y-2">
            {order.items.length === 0 ? (
              <p className="text-sm text-gray-500">Todavía no hay ítems.</p>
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

          <div className="flex justify-between text-base font-bold text-gray-900">
            <span>Total</span>
            <span>L {order.total.toFixed(2)}</span>
          </div>

          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {notice ? <p className="text-sm text-green-700">{notice}</p> : null}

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
              {pendingToKitchen.length > 0 ? (
                <Button type="button" onClick={handleSendToKitchen} disabled={busy}>
                  Enviar a cocina
                </Button>
              ) : null}
              {order.items.length > 0 && pendingToKitchen.length === 0 ? (
                <Button
                  type="button"
                  onClick={() => setShowCobrar(true)}
                  disabled={busy || !idCashRegisterSession}
                  className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  Cobrar
                </Button>
              ) : null}
            </div>
          )}
        </Card>
      ) : null}
    </AppShell>
  );
}
