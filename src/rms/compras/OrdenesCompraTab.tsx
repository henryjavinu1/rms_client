"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { fetchActiveProducts } from "@/rms/catalog/products.service";
import type { ProductRow } from "@/rms/catalog/products.types";
import { fetchWarehouses } from "@/rms/inventario/inventario.service";
import type { Warehouse } from "@/rms/inventario/inventario.types";
import {
  createPurchaseOrder,
  createPurchaseReceipt,
  fetchPurchaseOrders,
  fetchPurchaseReceipts,
  fetchSuppliers,
} from "./compras.service";
import type {
  PurchaseOrderDetailInput,
  PurchaseOrderRow,
  PurchaseReceiptDetailInput,
  PurchaseReceiptRow,
  SupplierRow,
} from "./compras.types";

interface LineDraft {
  idProduct: string;
  quantity: string;
  unitCost: string;
}

function emptyLine(): LineDraft {
  return { idProduct: "", quantity: "", unitCost: "" };
}

export function OrdenesCompraTab() {
  const [orders, setOrders] = useState<PurchaseOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<ProductRow[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [idSupplier, setIdSupplier] = useState("");
  const [idWarehouse, setIdWarehouse] = useState("");
  const [lines, setLines] = useState<LineDraft[]>([emptyLine()]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [selected, setSelected] = useState<PurchaseOrderRow | null>(null);
  const [receipts, setReceipts] = useState<PurchaseReceiptRow[]>([]);
  const [receiptLines, setReceiptLines] = useState<LineDraft[]>([emptyLine()]);
  const [receivingBusy, setReceivingBusy] = useState(false);
  const [receiveError, setReceiveError] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    setError(null);
    try {
      setOrders(await fetchPurchaseOrders());
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las órdenes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
    fetchSuppliers().then(setSuppliers);
    fetchWarehouses().then(setWarehouses);
    fetchActiveProducts().then(setProducts);
  }, []);

  function updateLine(
    setter: typeof setLines,
    index: number,
    patch: Partial<LineDraft>,
  ) {
    setter((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const details: PurchaseOrderDetailInput[] = lines
        .filter((l) => l.idProduct && Number(l.quantity) > 0)
        .map((l) => ({
          idProduct: l.idProduct,
          quantityOrdered: Number(l.quantity),
          unitCost: Number(l.unitCost) || 0,
        }));
      if (details.length === 0) throw new Error("Agregá al menos un ítem.");
      const today = new Date().toISOString().slice(0, 10);
      await createPurchaseOrder({
        idSupplier,
        idWarehouse,
        orderDate: today,
        expectedDate: today,
        details,
      });
      setIdSupplier("");
      setIdWarehouse("");
      setLines([emptyLine()]);
      setShowForm(false);
      await loadOrders();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "No se pudo crear la orden.");
    } finally {
      setCreating(false);
    }
  }

  async function openOrder(o: PurchaseOrderRow) {
    setSelected(o);
    setReceipts(await fetchPurchaseReceipts(o.id_purchase_order));
  }

  async function handleReceive() {
    if (!selected) return;
    setReceivingBusy(true);
    setReceiveError(null);
    try {
      const details: PurchaseReceiptDetailInput[] = receiptLines
        .filter((l) => l.idProduct && Number(l.quantity) > 0)
        .map((l) => ({
          idProduct: l.idProduct,
          quantityReceived: Number(l.quantity),
          unitCost: Number(l.unitCost) || 0,
        }));
      if (details.length === 0) throw new Error("Agregá al menos un ítem recibido.");
      await createPurchaseReceipt(selected.id_purchase_order, {
        receiptDate: new Date().toISOString().slice(0, 10),
        details,
      });
      setReceiptLines([emptyLine()]);
      setReceipts(await fetchPurchaseReceipts(selected.id_purchase_order));
      await loadOrders();
    } catch (err) {
      setReceiveError(err instanceof Error ? err.message : "No se pudo registrar la recepción.");
    } finally {
      setReceivingBusy(false);
    }
  }

  function renderLines(lines: LineDraft[], setter: typeof setLines) {
    return (
      <div className="space-y-1">
        {lines.map((l, i) => (
          <div key={i} className="flex gap-1">
            <select
              value={l.idProduct}
              onChange={(e) => updateLine(setter, i, { idProduct: e.target.value })}
              className="flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs"
            >
              <option value="">Producto…</option>
              {products.map((p) => (
                <option key={p.id_product} value={p.id_product}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              value={l.quantity}
              onChange={(e) => updateLine(setter, i, { quantity: e.target.value })}
              placeholder="Cant."
              className="w-16 rounded-md border border-gray-300 px-2 py-1 text-xs"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              value={l.unitCost}
              onChange={(e) => updateLine(setter, i, { unitCost: e.target.value })}
              placeholder="Costo u."
              className="w-20 rounded-md border border-gray-300 px-2 py-1 text-xs"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setter((prev) => [...prev, emptyLine()])}
          className="text-xs text-brand-700 hover:underline"
        >
          + ítem
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      <div className="flex-1">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm text-gray-500">{orders.length} órdenes</p>
          <Button
            onClick={() => setShowForm((v) => !v)}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
          >
            + Nueva orden
          </Button>
        </div>

        {showForm ? (
          <Card className="mb-4">
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select
                  required
                  value={idSupplier}
                  onChange={(e) => setIdSupplier(e.target.value)}
                  className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                >
                  <option value="">Proveedor…</option>
                  {suppliers.map((s) => (
                    <option key={s.id_supplier} value={s.id_supplier}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={idWarehouse}
                  onChange={(e) => setIdWarehouse(e.target.value)}
                  className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                >
                  <option value="">Almacén…</option>
                  {warehouses.map((w) => (
                    <option key={w.id_warehouse} value={w.id_warehouse}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              {renderLines(lines, setLines)}
              {createError ? <p className="text-sm text-red-700">{createError}</p> : null}
              <Button
                type="submit"
                disabled={creating}
                className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {creating ? "Creando…" : "Crear orden"}
              </Button>
            </form>
          </Card>
        ) : null}

        <Card className="p-0">
          {loading ? (
            <p className="p-4 text-sm text-gray-500">Cargando…</p>
          ) : error ? (
            <p className="p-4 text-sm text-red-700">{error}</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                  <th className="px-4 py-3">N°</th>
                  <th className="px-4 py-3">Proveedor</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o.id_purchase_order}
                    onClick={() => openOrder(o)}
                    className="cursor-pointer border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">
                      {o.purchase_order_number}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{o.supplier_name}</td>
                    <td className="px-4 py-3 text-gray-700">
                      L {Number(o.total_amount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      {selected ? (
        <div className="w-80 shrink-0 space-y-3">
          <Card>
            <p className="mb-2 text-sm font-semibold text-gray-900">
              {selected.purchase_order_number}
            </p>
            <p className="mb-3 text-xs font-medium text-gray-500">Recepciones</p>
            <div className="mb-3 space-y-1">
              {receipts.length === 0 ? (
                <p className="text-xs text-gray-400">Sin recepciones todavía.</p>
              ) : (
                receipts.map((r) => (
                  <p key={r.id_purchase_receipt} className="text-sm text-gray-700">
                    {r.receipt_number} · {r.status}
                  </p>
                ))
              )}
            </div>
            <p className="mb-1 text-xs font-medium text-gray-500">Nueva recepción</p>
            {renderLines(receiptLines, setReceiptLines)}
            {receiveError ? <p className="mt-2 text-sm text-red-700">{receiveError}</p> : null}
            <Button
              onClick={handleReceive}
              disabled={receivingBusy}
              className="mt-2 w-full border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {receivingBusy ? "Registrando…" : "Registrar recepción"}
            </Button>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
