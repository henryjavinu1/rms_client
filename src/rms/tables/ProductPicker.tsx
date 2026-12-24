"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { fetchActiveProducts } from "./products.service";
import type { ProductRow } from "./products.types";

export function ProductPicker({
  onPick,
  onCancel,
}: {
  onPick: (product: ProductRow, quantity: number) => void;
  onCancel: () => void;
}) {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [idProduct, setIdProduct] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchActiveProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const selected = products.find((p) => p.id_product === idProduct);

  return (
    <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
      {loading ? (
        <p className="text-sm text-gray-500">Cargando productos…</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-gray-500">
          Todavía no hay productos activos en el catálogo — cargá el menú primero para poder
          agregar ítems a una orden.
        </p>
      ) : (
        <div className="space-y-2">
          <select
            value={idProduct}
            onChange={(e) => setIdProduct(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Seleccionar producto…</option>
            {products.map((p) => (
              <option key={p.id_product} value={p.id_product}>
                {p.name} {p.price != null ? `· L ${p.price.toFixed(2)}` : ""}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

          <div className="flex gap-2">
            <Button
              type="button"
              disabled={!selected}
              onClick={() => selected && onPick(selected, quantity)}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              Agregar
            </Button>
            <Button type="button" onClick={onCancel}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
