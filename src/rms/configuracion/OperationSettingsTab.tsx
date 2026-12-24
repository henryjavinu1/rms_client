"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { fetchOperationSettings, updateOperationSettings } from "./configuracion.service";
import type { InventoryDeductionMoment, OrderNumberReset } from "./configuracion.types";

export function OperationSettingsTab() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [exists, setExists] = useState(false);

  const [currencyCode, setCurrencyCode] = useState("HNL");
  const [currencySymbol, setCurrencySymbol] = useState("L");
  const [tipEnabled, setTipEnabled] = useState(false);
  const [tipPercentage, setTipPercentage] = useState("");
  const [maxCashierDiscountPct, setMaxCashierDiscountPct] = useState("0");
  const [kitchenWarningMinutes, setKitchenWarningMinutes] = useState("10");
  const [kitchenLateMinutes, setKitchenLateMinutes] = useState("20");
  const [inventoryDeductionMoment, setInventoryDeductionMoment] =
    useState<InventoryDeductionMoment>("AL_ENVIAR_COCINA");
  const [deliveryFeeDefault, setDeliveryFeeDefault] = useState("0");
  const [orderNumberReset, setOrderNumberReset] = useState<OrderNumberReset>("DIARIO");
  const [allowNegativeStock, setAllowNegativeStock] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const settings = await fetchOperationSettings(ACTIVE_BRANCH_ID);
        if (settings) {
          setExists(true);
          setCurrencyCode(settings.currency_code);
          setCurrencySymbol(settings.currency_symbol);
          setTipEnabled(settings.tip_enabled);
          setTipPercentage(settings.tip_percentage ?? "");
          setMaxCashierDiscountPct(settings.max_cashier_discount_pct);
          setKitchenWarningMinutes(String(settings.kitchen_warning_minutes));
          setKitchenLateMinutes(String(settings.kitchen_late_minutes));
          setInventoryDeductionMoment(settings.inventory_deduction_moment);
          setDeliveryFeeDefault(settings.delivery_fee_default);
          setOrderNumberReset(settings.order_number_reset);
          setAllowNegativeStock(settings.allow_negative_stock);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "No se pudo cargar la configuración operativa.",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      await updateOperationSettings(ACTIVE_BRANCH_ID, {
        currencyCode: currencyCode.trim(),
        currencySymbol: currencySymbol.trim(),
        tipEnabled,
        tipPercentage: tipPercentage.trim() ? Number(tipPercentage) : undefined,
        maxCashierDiscountPct: Number(maxCashierDiscountPct),
        kitchenWarningMinutes: Number(kitchenWarningMinutes),
        kitchenLateMinutes: Number(kitchenLateMinutes),
        inventoryDeductionMoment,
        deliveryFeeDefault: Number(deliveryFeeDefault),
        orderNumberReset,
        allowNegativeStock,
      });
      setExists(true);
      setSaved(true);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "No se pudo actualizar la configuración operativa.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-gray-500">Cargando…</p>;
  if (error) return <p className="text-sm text-red-700">{error}</p>;

  return (
    <Card>
      {!exists ? (
        <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Esta sucursal aún no tiene configuración operativa. Complete y guarde para crearla.
        </p>
      ) : null}
      <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-gray-700">Código de moneda</label>
          <input
            value={currencyCode}
            onChange={(e) => setCurrencyCode(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Símbolo de moneda</label>
          <input
            value={currencySymbol}
            onChange={(e) => setCurrencySymbol(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>

        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={tipEnabled}
              onChange={(e) => setTipEnabled(e.target.checked)}
              className="rounded border-gray-300"
            />
            Habilitar propina sugerida
          </label>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">
            % propina sugerida
          </label>
          <input
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={tipPercentage}
            onChange={(e) => setTipPercentage(e.target.value)}
            disabled={!tipEnabled}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm disabled:bg-gray-50"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">
            % máx. descuento por cajero
          </label>
          <input
            type="number"
            min={0}
            max={100}
            step="0.01"
            required
            value={maxCashierDiscountPct}
            onChange={(e) => setMaxCashierDiscountPct(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">
            Tarifa de envío por defecto
          </label>
          <input
            type="number"
            min={0}
            step="0.01"
            required
            value={deliveryFeeDefault}
            onChange={(e) => setDeliveryFeeDefault(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">
            Minutos para aviso de cocina
          </label>
          <input
            type="number"
            min={0}
            required
            value={kitchenWarningMinutes}
            onChange={(e) => setKitchenWarningMinutes(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">
            Minutos para marcar atraso de cocina
          </label>
          <input
            type="number"
            min={0}
            required
            value={kitchenLateMinutes}
            onChange={(e) => setKitchenLateMinutes(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">
            Momento de descuento de inventario
          </label>
          <select
            value={inventoryDeductionMoment}
            onChange={(e) =>
              setInventoryDeductionMoment(e.target.value as InventoryDeductionMoment)
            }
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          >
            <option value="AL_ENVIAR_COCINA">Al enviar a cocina</option>
            <option value="AL_COBRAR">Al cobrar</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">
            Reinicio de numeración de órdenes
          </label>
          <select
            value={orderNumberReset}
            onChange={(e) => setOrderNumberReset(e.target.value as OrderNumberReset)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          >
            <option value="DIARIO">Diario</option>
            <option value="NUNCA">Nunca</option>
          </select>
        </div>

        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={allowNegativeStock}
              onChange={(e) => setAllowNegativeStock(e.target.checked)}
              className="rounded border-gray-300"
            />
            Permitir inventario negativo
          </label>
        </div>

        {saveError ? (
          <p className="text-sm text-red-700 md:col-span-2">{saveError}</p>
        ) : null}
        {saved ? (
          <p className="text-sm text-green-700 md:col-span-2">Configuración guardada.</p>
        ) : null}

        <Button
          type="submit"
          disabled={saving}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 md:col-span-2"
        >
          {saving ? "Guardando…" : "Guardar configuración"}
        </Button>
      </form>
    </Card>
  );
}
