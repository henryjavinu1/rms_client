"use client";

import { useEffect, useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { fetchCategoryLeaves } from "@/rms/catalog/categories.service";
import type { CategoryLeaf } from "@/rms/catalog/categories.types";
import { fetchModifiersByGroup, fetchProductModifierGroups } from "@/rms/catalog/modifierGroups.service";
import type { ModifierOption, ProductModifierGroup } from "@/rms/catalog/modifierGroups.types";
import { fetchActiveProducts } from "@/rms/catalog/products.service";
import type { ProductRow } from "@/rms/catalog/products.types";

export function ProductPicker({
  onPick,
  onCancel,
}: {
  onPick: (product: ProductRow, quantity: number, modifierIds: string[]) => void;
  onCancel: () => void;
}) {
  const [categories, setCategories] = useState<CategoryLeaf[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState<ProductRow | null>(null);
  const [groups, setGroups] = useState<ProductModifierGroup[]>([]);
  const [optionsByGroup, setOptionsByGroup] = useState<Record<string, ModifierOption[]>>({});
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchCategoryLeaves().then(setCategories);
  }, []);

  useEffect(() => {
    setLoadingProducts(true);
    fetchActiveProducts({ name: search || undefined, idCategory: activeCategory ?? undefined })
      .then(setProducts)
      .finally(() => setLoadingProducts(false));
  }, [search, activeCategory]);

  async function handleSelectProduct(product: ProductRow) {
    setSelectedProduct(product);
    setSelections({});
    setQuantity(1);
    setLoadingGroups(true);
    try {
      const productGroups = await fetchProductModifierGroups(product.id_product);
      setGroups(productGroups);
      const byGroup: Record<string, ModifierOption[]> = {};
      for (const g of productGroups) {
        byGroup[g.id_modifier_group] = await fetchModifiersByGroup(g.id_modifier_group);
      }
      setOptionsByGroup(byGroup);
    } finally {
      setLoadingGroups(false);
    }
  }

  function toggleOption(group: ProductModifierGroup, idModifier: string) {
    setSelections((prev) => {
      const current = prev[group.id_modifier_group] ?? [];
      if (group.selection_type === "UNICA") {
        return { ...prev, [group.id_modifier_group]: [idModifier] };
      }
      const next = current.includes(idModifier)
        ? current.filter((id) => id !== idModifier)
        : [...current, idModifier];
      return { ...prev, [group.id_modifier_group]: next };
    });
  }

  const missingRequired = groups.some(
    (g) => g.is_required && (selections[g.id_modifier_group]?.length ?? 0) === 0,
  );

  function handleConfirm() {
    if (!selectedProduct) return;
    const modifierIds = Object.values(selections).flat();
    onPick(selectedProduct, quantity, modifierIds);
  }

  if (selectedProduct) {
    return (
      <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
        <p className="mb-2 text-sm font-semibold text-gray-900">{selectedProduct.name}</p>

        {loadingGroups ? (
          <p className="text-sm text-gray-500">Cargando modificadores…</p>
        ) : (
          <div className="space-y-3">
            {groups.map((group) => (
              <div key={group.id_modifier_group}>
                <p className="mb-1 text-xs font-medium text-gray-700">
                  {group.name}
                  {group.is_required ? (
                    <span className="ml-1 text-red-600">* obligatorio</span>
                  ) : null}
                </p>
                <div className="space-y-1">
                  {(optionsByGroup[group.id_modifier_group] ?? []).map((opt) => (
                    <label key={opt.id_modifier} className="flex items-center gap-2 text-sm">
                      <input
                        type={group.selection_type === "UNICA" ? "radio" : "checkbox"}
                        name={group.id_modifier_group}
                        checked={(selections[group.id_modifier_group] ?? []).includes(
                          opt.id_modifier,
                        )}
                        onChange={() => toggleOption(group, opt.id_modifier)}
                      />
                      <span>{opt.name}</span>
                      {Number(opt.extra_price) > 0 ? (
                        <span className="text-gray-500">
                          +L {Number(opt.extra_price).toFixed(2)}
                        </span>
                      ) : null}
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div>
              <label className="block text-xs font-medium text-gray-700">Cantidad</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                disabled={missingRequired}
                onClick={handleConfirm}
                className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
              >
                Agregar al pedido
              </Button>
              <Button type="button" onClick={() => setSelectedProduct(null)}>
                Volver
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar producto…"
        className="mb-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />

      {categories.length > 0 ? (
        <div className="mb-2 flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveCategory(null)}
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              activeCategory === null
                ? "bg-brand-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Todas
          </button>
          {categories.map((c) => (
            <button
              key={c.id_category}
              onClick={() => setActiveCategory(c.id_category)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                activeCategory === c.id_category
                  ? "bg-brand-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      ) : null}

      {loadingProducts ? (
        <p className="text-sm text-gray-500">Cargando productos…</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-gray-500">
          No hay productos activos para este filtro — cargá el menú primero para poder agregar
          ítems a una orden.
        </p>
      ) : (
        <div className="max-h-56 space-y-1 overflow-y-auto">
          {products.map((p) => (
            <button
              key={p.id_product}
              onClick={() => handleSelectProduct(p)}
              className="flex w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-left text-sm hover:border-brand-400"
            >
              <span>{p.name}</span>
              <span className="text-gray-500">
                {p.price != null ? `L ${p.price.toFixed(2)}` : "—"}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-2">
        <Button type="button" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
