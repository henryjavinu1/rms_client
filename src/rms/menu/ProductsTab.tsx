"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { fetchCategoryLeaves } from "@/rms/catalog/categories.service";
import type { CategoryLeaf } from "@/rms/catalog/categories.types";
import {
  fetchModifierGroups,
  fetchProductModifierGroups,
  setProductModifierGroups,
} from "@/rms/catalog/modifierGroups.service";
import type { ModifierGroupRow } from "@/rms/catalog/modifierGroups.types";
import { createProduct, fetchProducts, toggleProductStatus } from "@/rms/catalog/products.service";
import type { ProductRow } from "@/rms/catalog/products.types";
import { fetchStations } from "@/rms/catalog/stations.service";
import type { StationRow } from "@/rms/catalog/stations.types";

type ProductType = "PLATILLO" | "REVENTA" | "SERVICIO";

export function ProductsTab() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<CategoryLeaf[]>([]);
  const [stations, setStations] = useState<StationRow[]>([]);
  const [allGroups, setAllGroups] = useState<ModifierGroupRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [idCategory, setIdCategory] = useState("");
  const [productCode, setProductCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [productType, setProductType] = useState<ProductType>("REVENTA");
  const [idStation, setIdStation] = useState("");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [costSource, setCostSource] = useState<"MANUAL" | "RECETA">("MANUAL");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [expanded, setExpanded] = useState<string | null>(null);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [assignBusy, setAssignBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [productsData, categoriesData, stationsData, groupsData] = await Promise.all([
        fetchProducts(),
        fetchCategoryLeaves(),
        fetchStations(),
        fetchModifierGroups(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
      setStations(stationsData);
      setAllGroups(groupsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar los productos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const needsCostSource = productType === "PLATILLO";
  const clientSideError =
    needsCostSource && !cost.trim()
      ? "Un platillo requiere costo y origen de costo (MANUAL o RECETA)."
      : null;

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (clientSideError) {
      setFormError(clientSideError);
      return;
    }
    setBusy(true);
    setFormError(null);
    try {
      await createProduct({
        idCategory,
        productCode: productCode.trim(),
        name: name.trim(),
        description: description.trim(),
        productType,
        idStation: idStation || undefined,
        price: price ? Number(price) : undefined,
        cost: cost ? Number(cost) : undefined,
        costSource: needsCostSource ? costSource : undefined,
        showInMenu: true,
        manageBatches: false,
        isPerishable: false,
        isService: productType === "SERVICIO",
      });
      setProductCode("");
      setName("");
      setDescription("");
      setPrice("");
      setCost("");
      setShowForm(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo crear el producto.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleStatus(p: ProductRow) {
    try {
      await toggleProductStatus(p.id_product, !p.is_active);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cambiar el estado.");
    }
  }

  async function toggleExpand(p: ProductRow) {
    if (expanded === p.id_product) {
      setExpanded(null);
      return;
    }
    setExpanded(p.id_product);
    const current = await fetchProductModifierGroups(p.id_product);
    setSelectedGroups(current.map((g) => g.id_modifier_group));
  }

  function toggleGroupSelection(idGroup: string) {
    setSelectedGroups((prev) =>
      prev.includes(idGroup) ? prev.filter((id) => id !== idGroup) : [...prev, idGroup],
    );
  }

  async function handleSaveGroups(idProduct: string) {
    setAssignBusy(true);
    try {
      await setProductModifierGroups(idProduct, selectedGroups);
      setExpanded(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron asignar los grupos.");
    } finally {
      setAssignBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">{products.length} productos</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          disabled={categories.length === 0}
          title={categories.length === 0 ? "Creá una categoría primero" : undefined}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
        >
          + Nuevo producto
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <select
              required
              value={idCategory}
              onChange={(e) => setIdCategory(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">Categoría…</option>
              {categories.map((c) => (
                <option key={c.id_category} value={c.id_category}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              required
              value={productCode}
              onChange={(e) => setProductCode(e.target.value)}
              placeholder="Código"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <select
              value={productType}
              onChange={(e) => setProductType(e.target.value as ProductType)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="REVENTA">Reventa</option>
              <option value="PLATILLO">Platillo</option>
              <option value="SERVICIO">Servicio</option>
            </select>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm md:col-span-2"
            />
            <input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Precio"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="Costo"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            {productType === "PLATILLO" ? (
              <>
                <select
                  value={costSource}
                  onChange={(e) => setCostSource(e.target.value as "MANUAL" | "RECETA")}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="MANUAL">Costo manual</option>
                  <option value="RECETA">Costo por receta</option>
                </select>
                <select
                  value={idStation}
                  onChange={(e) => setIdStation(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="">Estación…</option>
                  {stations.map((s) => (
                    <option key={s.id_station} value={s.id_station}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </>
            ) : null}

            {(formError ?? clientSideError) ? (
              <p className="text-sm text-red-700 md:col-span-3">{formError ?? clientSideError}</p>
            ) : null}

            <div className="md:col-span-3">
              <Button
                type="submit"
                disabled={busy}
                className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {busy ? "Creando…" : "Crear producto"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="p-0">
        {loading ? (
          <p className="p-4 text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="p-4 text-sm text-red-700">{error}</p>
        ) : products.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">Todavía no hay productos cargados.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {products.map((p) => (
              <div key={p.id_product} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-gray-900">{p.name}</span>{" "}
                    <span className="text-xs text-gray-500">
                      {p.product_code} · {p.category_name} · {p.product_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-700">
                      {p.price != null ? `L ${Number(p.price).toFixed(2)}` : "—"}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {p.is_active ? "Activo" : "Inactivo"}
                    </span>
                    <button
                      onClick={() => handleToggleStatus(p)}
                      className="text-xs text-gray-500 hover:text-brand-700"
                    >
                      {p.is_active ? "Desactivar" : "Activar"}
                    </button>
                    <button
                      onClick={() => toggleExpand(p)}
                      className="text-xs text-brand-700 hover:underline"
                    >
                      {expanded === p.id_product ? "Ocultar" : "Modificadores"}
                    </button>
                  </div>
                </div>

                {expanded === p.id_product ? (
                  <div className="mt-3 space-y-2 rounded-md border border-gray-100 bg-gray-50 p-3">
                    {allGroups.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No hay grupos de modificadores todavía — creá uno en la pestaña
                        correspondiente.
                      </p>
                    ) : (
                      allGroups.map((g) => (
                        <label
                          key={g.id_modifier_group}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={selectedGroups.includes(g.id_modifier_group)}
                            onChange={() => toggleGroupSelection(g.id_modifier_group)}
                            className="rounded border-gray-300"
                          />
                          {g.name}
                        </label>
                      ))
                    )}
                    {allGroups.length > 0 ? (
                      <Button
                        type="button"
                        onClick={() => handleSaveGroups(p.id_product)}
                        disabled={assignBusy}
                        className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                      >
                        {assignBusy ? "Guardando…" : "Guardar"}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
