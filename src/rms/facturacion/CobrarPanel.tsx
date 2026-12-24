"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import type { OrderFull } from "@/rms/tables/orders.types";
import { fetchPaymentMethods, registerSale } from "./facturacion.service";
import type { PaymentMethod, RegisterSaleResult, SalePaymentInput } from "./facturacion.types";

interface PaymentLine {
  idPaymentMethod: string;
  amount: string;
  reference: string;
}

function emptyLine(): PaymentLine {
  return { idPaymentMethod: "", amount: "", reference: "" };
}

export function CobrarPanel({
  idOrder,
  idCashRegisterSession,
  order,
  onSuccess,
  onCancel,
}: {
  idOrder: string;
  idCashRegisterSession: string;
  order: OrderFull;
  onSuccess: (result: RegisterSaleResult) => void;
  onCancel: () => void;
}) {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [lines, setLines] = useState<PaymentLine[]>([emptyLine()]);
  const [isFactura, setIsFactura] = useState(false);
  const [idCustomer, setIdCustomer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPaymentMethods()
      .then(setMethods)
      .finally(() => setLoadingMethods(false));
  }, []);

  function updateLine(index: number, patch: Partial<PaymentLine>) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()]);
  }

  function removeLine(index: number) {
    setLines((prev) => prev.filter((_, i) => i !== index));
  }

  const paid = lines.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
  const missing = order.total - paid;
  const canSubmit = missing <= 0 && lines.every((l) => l.idPaymentMethod && Number(l.amount) > 0);

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const payments: SalePaymentInput[] = lines.map((l) => ({
        idPaymentMethod: l.idPaymentMethod,
        amount: Number(l.amount),
        reference: l.reference.trim() || undefined,
      }));
      const result = await registerSale({
        idOrder,
        idCashRegisterSession,
        payments,
        documentType: isFactura ? "FACTURA" : "TICKET",
        idCustomer: isFactura ? idCustomer.trim() || undefined : undefined,
      });
      onSuccess(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar la venta.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-3 border-brand-200">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Cobrar</p>
        <button onClick={onCancel} className="text-sm text-gray-400 hover:text-gray-700">
          Cerrar
        </button>
      </div>

      <p className="text-lg font-bold text-gray-900">Total: L {order.total.toFixed(2)}</p>

      <div className="space-y-2">
        {lines.map((line, i) => (
          <div key={i} className="flex items-center gap-2">
            <select
              value={line.idPaymentMethod}
              onChange={(e) => updateLine(i, { idPaymentMethod: e.target.value })}
              className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="">Método…</option>
              {methods.map((m) => (
                <option key={m.id_payment_method} value={m.id_payment_method}>
                  {m.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              step="0.01"
              value={line.amount}
              onChange={(e) => updateLine(i, { amount: e.target.value })}
              placeholder="Monto"
              className="w-24 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
            <input
              value={line.reference}
              onChange={(e) => updateLine(i, { reference: e.target.value })}
              placeholder="Referencia (no efectivo)"
              className="w-32 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
            {lines.length > 1 ? (
              <button
                type="button"
                onClick={() => removeLine(i)}
                className="text-xs text-gray-400 hover:text-red-600"
              >
                Quitar
              </button>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          onClick={addLine}
          disabled={loadingMethods}
          className="text-xs text-brand-700 hover:underline"
        >
          + Agregar método de pago
        </button>
      </div>

      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Pagado: L {paid.toFixed(2)}</span>
        <span className={missing > 0 ? "text-red-700" : "text-green-700"}>
          {missing > 0 ? `Falta: L ${missing.toFixed(2)}` : `Cambio: L ${Math.abs(missing).toFixed(2)}`}
        </span>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={isFactura}
          onChange={(e) => setIsFactura(e.target.checked)}
          className="rounded border-gray-300"
        />
        Emitir factura
      </label>
      {isFactura ? (
        <div>
          <input
            value={idCustomer}
            onChange={(e) => setIdCustomer(e.target.value)}
            placeholder="ID del cliente (UUID)"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-gray-400">
            Pegá el ID del cliente — la búsqueda de clientes llega en una fase posterior.
          </p>
        </div>
      ) : null}

      {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit || submitting}
        className="w-full border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? "Cobrando…" : "Confirmar cobro"}
      </Button>
    </Card>
  );
}
