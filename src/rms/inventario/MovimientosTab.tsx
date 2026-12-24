"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { fetchActiveProducts } from "@/rms/catalog/products.service";
import type { ProductRow } from "@/rms/catalog/products.types";
import { createManualMovement, fetchWarehouses } from "./inventario.service";
import type { Warehouse } from "./inventario.types";

export function MovimientosTab() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [idWarehouse, setIdWarehouse] = useState("");
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [idProduct, setIdProduct] = useState("");
  const [direction, setDirection] = useState<"IN" | "OUT">("IN");
  const [type, setType] = useState<"AJUSTE" | "MERMA" | "CONSUMO_PERSONAL">("AJUSTE");
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState("");
  const [observations, setObservations] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetchWarehouses().then((ws) => {
      setWarehouses(ws);
      setIdWarehouse((prev) => prev || ws[0]?.id_warehouse || "");
    });
    fetchActiveProducts().then(setProducts);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = await createManualMovement({
        direction,
        type,
        idWarehouse,
        details: idProduct
          ? [
              {
                idProduct,
                quantity,
                unitCost: unitCost.trim() ? Number(unitCost) : undefined,
              },
            ]
          : undefined,
        observations: observations.trim() || undefined,
      });
      setNotice(
        `Movimiento ${result.o_document_number} registrado (${result.o_lines_count} línea(s)).`,
      );
      setIdProduct("");
      setQuantity(1);
      setUnitCost("");
      setObservations("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar el movimiento.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="max-w-xl">
      <p className="mb-3 text-sm font-semibold text-gray-900">Registrar movimiento manual</p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700">Almacén</label>
            <select
              required
              value={idWarehouse}
              onChange={(e) => setIdWarehouse(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="">Seleccionar…</option>
              {warehouses.map((w) => (
                <option key={w.id_warehouse} value={w.id_warehouse}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Producto</label>
            <select
              value={idProduct}
              onChange={(e) => setIdProduct(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="">Seleccionar…</option>
              {products.map((p) => (
                <option key={p.id_product} value={p.id_product}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Dirección</label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as "IN" | "OUT")}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="IN">Entrada</option>
              <option value="OUT">Salida</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Tipo</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="AJUSTE">Ajuste</option>
              <option value="MERMA">Merma</option>
              <option value="CONSUMO_PERSONAL">Consumo personal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Cantidad</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700">Costo unitario (opcional)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Observaciones</label>
          <input
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {notice ? <p className="text-sm text-green-700">{notice}</p> : null}

        <Button
          type="submit"
          disabled={submitting || !idWarehouse}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? "Registrando…" : "Registrar movimiento"}
        </Button>
      </form>
    </Card>
  );
}
