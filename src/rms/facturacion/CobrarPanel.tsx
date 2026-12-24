"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { CustomerPicker } from "@/rms/clientes/CustomerPicker";
import type { OrderFull } from "@/rms/tables/orders.types";
import { fetchPaymentMethods, registerSale } from "./facturacion.service";
import type { PaymentMethod, RegisterSaleResult, SalePaymentInput } from "./facturacion.types";

interface PaymentLine {
  idPaymentMethod: string;
  amount: string;
  amountTendered: string;
  reference: string;
}

function emptyLine(): PaymentLine {
  return { idPaymentMethod: "", amount: "", amountTendered: "", reference: "" };
}

function isCashMethod(methods: PaymentMethod[], idPaymentMethod: string): boolean {
  const method = methods.find((m) => m.id_payment_method === idPaymentMethod);
  return !!method && method.name.toLowerCase().includes("efectivo");
}

export function CobrarPanel({
  idOrder,
  idCashRegisterSession,
  order,
  itemIds,
  total,
  title = "Cobrar",
  onSuccess,
  onCancel,
}: {
  idOrder: string;
  idCashRegisterSession: string;
  order: OrderFull;
  /** When set, charges only these order-item ids (split-bill) instead of the whole order. */
  itemIds?: string[];
  /** Amount to charge — defaults to `order.total`. Required when `itemIds` is a subset. */
  total?: number;
  title?: string;
  onSuccess: (result: RegisterSaleResult) => void;
  onCancel: () => void;
}) {
  const chargeTotal = total ?? order.total;
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [lines, setLines] = useState<PaymentLine[]>([emptyLine()]);
  const [isFactura, setIsFactura] = useState(false);
  const [idCustomer, setIdCustomer] = useState("");
  const [customerLabel, setCustomerLabel] = useState("");
  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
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

  // The API requires sum(payments.amount) to equal the order total EXACTLY
  // (ps_register_sale: `IF ROUND(v_sum_payments,2) <> ROUND(v_total,2) THEN RAISE EXCEPTION`).
  // Overpaying is not a valid way to request change — change only comes from
  // amountTendered on the cash line (server computes
  // `GREATEST(cash_tendered - cash_amount, 0)`), confirmed by reading
  // `database/functions/07_sales.sql` live.
  const paid = lines.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
  const remaining = chargeTotal - paid;
  const amountsBalance = Math.abs(remaining) < 0.01;

  const missingReference = lines.some(
    (l) => l.idPaymentMethod && !isCashMethod(methods, l.idPaymentMethod) && !l.reference.trim(),
  );

  const previewChange = lines.reduce((sum, l) => {
    if (!isCashMethod(methods, l.idPaymentMethod)) return sum;
    const tendered = Number(l.amountTendered) || Number(l.amount) || 0;
    const amount = Number(l.amount) || 0;
    return sum + Math.max(tendered - amount, 0);
  }, 0);

  const canSubmit =
    amountsBalance &&
    !missingReference &&
    lines.every((l) => l.idPaymentMethod && Number(l.amount) > 0);

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const payments: SalePaymentInput[] = lines.map((l) => ({
        idPaymentMethod: l.idPaymentMethod,
        amount: Number(l.amount),
        amountTendered:
          isCashMethod(methods, l.idPaymentMethod) && l.amountTendered.trim()
            ? Number(l.amountTendered)
            : undefined,
        reference: l.reference.trim() || undefined,
      }));
      const result = await registerSale({
        idOrder,
        idCashRegisterSession,
        payments,
        documentType: isFactura ? "FACTURA" : "TICKET",
        idCustomer: isFactura ? idCustomer.trim() || undefined : undefined,
        itemIds,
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
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <button onClick={onCancel} className="text-sm text-gray-400 hover:text-gray-700">
          Cerrar
        </button>
      </div>

      <p className="text-lg font-bold text-gray-900">Total: L {chargeTotal.toFixed(2)}</p>

      <div className="space-y-2">
        {lines.map((line, i) => {
          const cash = isCashMethod(methods, line.idPaymentMethod);
          return (
            <div key={i} className="space-y-1 rounded-md border border-gray-100 p-2">
              <div className="flex items-center gap-2">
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
                {!cash ? (
                  <input
                    value={line.reference}
                    onChange={(e) => updateLine(i, { reference: e.target.value })}
                    placeholder="Referencia"
                    className="w-32 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                  />
                ) : null}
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
              {cash ? (
                <div className="flex items-center gap-2 pl-1">
                  <label className="text-xs text-gray-500">Recibido (para el cambio):</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={line.amountTendered}
                    onChange={(e) => updateLine(i, { amountTendered: e.target.value })}
                    placeholder={line.amount || "0"}
                    className="w-24 rounded-md border border-gray-300 px-2 py-1 text-xs"
                  />
                </div>
              ) : null}
            </div>
          );
        })}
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
        <span className={remaining > 0 ? "text-red-700" : remaining < 0 ? "text-amber-700" : "text-gray-500"}>
          {remaining > 0.01
            ? `Falta: L ${remaining.toFixed(2)}`
            : remaining < -0.01
              ? `Sobra: L ${Math.abs(remaining).toFixed(2)} (ajustá los montos, el total tiene que ser exacto)`
              : "Monto exacto"}
        </span>
      </div>
      {previewChange > 0 ? (
        <p className="text-sm text-green-700">Cambio a entregar: L {previewChange.toFixed(2)}</p>
      ) : null}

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
        <div className="space-y-2">
          {idCustomer && !showCustomerPicker ? (
            <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm">
              <span className="text-gray-700">Cliente: {customerLabel || idCustomer}</span>
              <button
                type="button"
                onClick={() => setShowCustomerPicker(true)}
                className="text-xs text-brand-700 hover:underline"
              >
                Cambiar
              </button>
            </div>
          ) : (
            <CustomerPicker
              onPick={(customer) => {
                setIdCustomer(customer.id_customer);
                setCustomerLabel(customer.label);
                setShowCustomerPicker(false);
              }}
              onCancel={() => setShowCustomerPicker(false)}
            />
          )}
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
