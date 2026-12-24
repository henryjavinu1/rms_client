"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { createTaxRate, fetchTaxRates } from "./configuracion.service";
import type { TaxRateCalcType, TaxRateRow, TaxRateType } from "./configuracion.types";

const TAX_TYPES: TaxRateType[] = ["ISV_GENERAL", "ISV_SELECTIVO", "EXENTO", "EXONERADO"];
const CALC_TYPES: TaxRateCalcType[] = ["PERCENTAGE", "FIXED"];

export function TaxRatesTab() {
  const [rates, setRates] = useState<TaxRateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [taxType, setTaxType] = useState<TaxRateType>("ISV_GENERAL");
  const [calcType, setCalcType] = useState<TaxRateCalcType>("PERCENTAGE");
  const [percentage, setPercentage] = useState("15");
  const [fixedAmount, setFixedAmount] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function loadRates() {
    setLoading(true);
    setError(null);
    try {
      setRates(await fetchTaxRates());
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las tasas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRates();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      await createTaxRate({
        name: name.trim(),
        taxType,
        calcType,
        percentage: calcType === "PERCENTAGE" ? Number(percentage) : undefined,
        fixedAmount: calcType === "FIXED" ? Number(fixedAmount) : undefined,
        isDefault,
      });
      setName("");
      setPercentage("15");
      setFixedAmount("");
      setIsDefault(false);
      setShowForm(false);
      await loadRates();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "No se pudo crear la tasa de impuesto.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-gray-500">{rates.length} tasas de impuesto</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nueva tasa
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-gray-700">Nombre</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ISV 15%"
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Tipo de impuesto</label>
              <select
                value={taxType}
                onChange={(e) => setTaxType(e.target.value as TaxRateType)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              >
                {TAX_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Tipo de cálculo</label>
              <select
                value={calcType}
                onChange={(e) => setCalcType(e.target.value as TaxRateCalcType)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              >
                {CALC_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            {calcType === "PERCENTAGE" ? (
              <div>
                <label className="block text-xs font-medium text-gray-700">Porcentaje (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  required
                  value={percentage}
                  onChange={(e) => setPercentage(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-gray-700">Monto fijo</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={fixedAmount}
                  onChange={(e) => setFixedAmount(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                />
              </div>
            )}
            <div className="flex items-end pb-2 md:col-span-2">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded border-gray-300"
                />
                Usar como tasa por defecto (desactiva las demás)
              </label>
            </div>
            {createError ? (
              <p className="text-sm text-red-700 md:col-span-2">{createError}</p>
            ) : null}
            <Button
              type="submit"
              disabled={creating}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 md:col-span-2"
            >
              {creating ? "Creando…" : "Crear tasa"}
            </Button>
          </form>
        </Card>
      ) : null}

      <Card className="p-0">
        {loading ? (
          <p className="p-4 text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="p-4 text-sm text-red-700">{error}</p>
        ) : rates.length === 0 ? (
          <p className="p-4 text-sm text-gray-400">Sin tasas de impuesto registradas.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Valor</th>
                <th className="px-4 py-3">Por defecto</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((r) => (
                <tr key={r.id_tax_rate} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                  <td className="px-4 py-3 text-gray-700">{r.tax_type}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {r.calc_type === "PERCENTAGE"
                      ? `${Number(r.percentage ?? 0)}%`
                      : `L ${Number(r.fixed_amount ?? 0).toFixed(2)}`}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{r.is_default ? "Sí" : "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {r.is_active ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
