"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { createCategory, fetchCategories, toggleCategoryActive } from "@/rms/catalog/categories.service";
import type { CategoryRow } from "@/rms/catalog/categories.types";

export function CategoriesTab() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setCategories(await fetchCategories());
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las categorías.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      await createCategory({ name: name.trim(), isActive: true });
      setName("");
      setShowForm(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo crear la categoría.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(cat: CategoryRow) {
    try {
      await toggleCategoryActive(cat.id_category, !cat.is_active);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la categoría.");
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">{categories.length} categorías</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nueva categoría
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleCreate} className="flex items-center gap-2">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre de la categoría"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <Button
              type="submit"
              disabled={busy}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {busy ? "Creando…" : "Crear"}
            </Button>
          </form>
          {formError ? <p className="mt-2 text-sm text-red-700">{formError}</p> : null}
        </Card>
      ) : null}

      <Card className="p-0">
        {loading ? (
          <p className="p-4 text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="p-4 text-sm text-red-700">{error}</p>
        ) : categories.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">
            Todavía no hay categorías. Creá la primera para empezar a cargar productos.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Padre</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id_category} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-4 py-3 text-gray-500">{c.parent_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        c.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {c.is_active ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleToggle(c)}
                      className="text-xs text-gray-500 hover:text-brand-700"
                    >
                      {c.is_active ? "Desactivar" : "Activar"}
                    </button>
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
