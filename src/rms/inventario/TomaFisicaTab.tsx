"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import {
  closePhysicalTake,
  createPhysicalTake,
  fetchPhysicalTakeProducts,
  fetchWarehouses,
  registerPhysicalCount,
} from "./inventario.service";
import type { ClosePhysicalTakeResult, PhysicalTakeProductRow, Warehouse } from "./inventario.types";

export function TomaFisicaTab() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [idWarehouse, setIdWarehouse] = useState("");
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [idPhysicalTake, setIdPhysicalTake] = useState<string | null>(null);
  const [products, setProducts] = useState<PhysicalTakeProductRow[]>([]);
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [savingCount, setSavingCount] = useState(false);
  const [countError, setCountError] = useState<string | null>(null);

  const [closing, setClosing] = useState(false);
  const [closeResult, setCloseResult] = useState<ClosePhysicalTakeResult | null>(null);
  const [closeError, setCloseError] = useState<string | null>(null);

  useEffect(() => {
    fetchWarehouses().then((ws) => {
      setWarehouses(ws);
      setIdWarehouse((prev) => prev || ws[0]?.id_warehouse || "");
    });
  }, []);

  async function loadProducts(id: string) {
    setLoadingProducts(true);
    try {
      setProducts(await fetchPhysicalTakeProducts(id));
    } finally {
      setLoadingProducts(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!idWarehouse) return;
    setCreating(true);
    setCreateError(null);
    try {
      const id = await createPhysicalTake({
        idBranch: ACTIVE_BRANCH_ID,
        idWarehouse,
        name: name.trim() || `Toma física ${new Date().toLocaleDateString()}`,
        startDate: new Date().toISOString().slice(0, 10),
      });
      setIdPhysicalTake(id);
      await loadProducts(id);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "No se pudo crear la toma física.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveCounts() {
    if (!idPhysicalTake) return;
    setSavingCount(true);
    setCountError(null);
    try {
      const details = Object.entries(counts)
        .filter(([, v]) => v.trim() !== "")
        .map(([idProduct, v]) => ({ idProduct, countedQuantity: Number(v) }));
      await registerPhysicalCount(idPhysicalTake, details);
      await loadProducts(idPhysicalTake);
      setCounts({});
    } catch (err) {
      setCountError(err instanceof Error ? err.message : "No se pudo registrar el conteo.");
    } finally {
      setSavingCount(false);
    }
  }

  async function handleClose() {
    if (!idPhysicalTake) return;
    setClosing(true);
    setCloseError(null);
    try {
      setCloseResult(await closePhysicalTake(idPhysicalTake));
    } catch (err) {
      setCloseError(err instanceof Error ? err.message : "No se pudo cerrar la toma física.");
    } finally {
      setClosing(false);
    }
  }

  if (!idPhysicalTake) {
    return (
      <Card className="max-w-md">
        <p className="mb-3 text-sm font-semibold text-gray-900">Nueva toma física</p>
        <form onSubmit={handleCreate} className="space-y-3">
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
            <label className="block text-xs font-medium text-gray-700">Nombre</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ej. Toma física fin de mes"
              className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
          {createError ? <p className="text-sm text-red-700">{createError}</p> : null}
          <Button
            type="submit"
            disabled={creating || !idWarehouse}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {creating ? "Creando…" : "Iniciar toma física"}
          </Button>
        </form>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Conteo de productos</p>
        {!closeResult ? (
          <Button
            onClick={handleClose}
            disabled={closing}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {closing ? "Cerrando…" : "Cerrar toma física"}
          </Button>
        ) : null}
      </div>

      {closeResult ? (
        <p className="mb-3 rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          Toma física cerrada ({closeResult.o_status}) — {closeResult.o_adjustments_posted}{" "}
          ajuste(s) aplicados.
        </p>
      ) : null}
      {closeError ? <p className="mb-3 text-sm text-red-700">{closeError}</p> : null}

      {loadingProducts ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-gray-500">
              <th className="py-1">Producto</th>
              <th className="py-1">Sistema</th>
              <th className="py-1">Contado</th>
              <th className="py-1">Diferencia</th>
              {!closeResult ? <th className="py-1">Nuevo conteo</th> : null}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id_product} className="border-t border-gray-100">
                <td className="py-1">{p.product_name}</td>
                <td className="py-1">
                  {p.system_quantity} {p.unit_abbr}
                </td>
                <td className="py-1">{p.has_count ? p.counted_quantity : "—"}</td>
                <td
                  className={`py-1 ${
                    p.difference && p.difference !== 0 ? "font-semibold text-amber-700" : ""
                  }`}
                >
                  {p.difference ?? "—"}
                </td>
                {!closeResult ? (
                  <td className="py-1">
                    <input
                      type="number"
                      value={counts[p.id_product] ?? ""}
                      onChange={(e) =>
                        setCounts((prev) => ({ ...prev, [p.id_product]: e.target.value }))
                      }
                      className="w-20 rounded-md border border-gray-300 px-2 py-1 text-sm"
                    />
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!closeResult ? (
        <div className="mt-3 flex items-center gap-2">
          <Button
            onClick={handleSaveCounts}
            disabled={savingCount}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {savingCount ? "Guardando…" : "Guardar conteos"}
          </Button>
          {countError ? <p className="text-sm text-red-700">{countError}</p> : null}
        </div>
      ) : null}
    </Card>
  );
}
