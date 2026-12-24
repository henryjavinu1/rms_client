"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import {
  createModifier,
  createModifierGroup,
  fetchModifierGroups,
  fetchModifiersByGroup,
} from "@/rms/catalog/modifierGroups.service";
import type { ModifierGroupRow, ModifierOption } from "@/rms/catalog/modifierGroups.types";

export function ModifierGroupsTab() {
  const [groups, setGroups] = useState<ModifierGroupRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [selectionType, setSelectionType] = useState<"UNICA" | "MULTIPLE">("UNICA");
  const [isRequired, setIsRequired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [expanded, setExpanded] = useState<string | null>(null);
  const [options, setOptions] = useState<Record<string, ModifierOption[]>>({});
  const [optionName, setOptionName] = useState("");
  const [optionPrice, setOptionPrice] = useState("0");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setGroups(await fetchModifierGroups());
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar los grupos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreateGroup(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      await createModifierGroup({
        name: name.trim(),
        selectionType,
        isRequired: isRequired ? "true" : "false",
      });
      setName("");
      setShowForm(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo crear el grupo.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleExpand(group: ModifierGroupRow) {
    if (expanded === group.id_modifier_group) {
      setExpanded(null);
      return;
    }
    setExpanded(group.id_modifier_group);
    if (!options[group.id_modifier_group]) {
      const opts = await fetchModifiersByGroup(group.id_modifier_group);
      setOptions((prev) => ({ ...prev, [group.id_modifier_group]: opts }));
    }
  }

  async function handleAddOption(idGroup: string) {
    if (!optionName.trim()) return;
    try {
      await createModifier(idGroup, {
        name: optionName.trim(),
        extraPrice: Number(optionPrice) || 0,
      });
      setOptionName("");
      setOptionPrice("0");
      const opts = await fetchModifiersByGroup(idGroup);
      setOptions((prev) => ({ ...prev, [idGroup]: opts }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo agregar la opción.");
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">{groups.length} grupos de modificadores</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nuevo grupo
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleCreateGroup} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre, ej. Término de cocción"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <select
              value={selectionType}
              onChange={(e) => setSelectionType(e.target.value as "UNICA" | "MULTIPLE")}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="UNICA">Selección única</option>
              <option value="MULTIPLE">Selección múltiple</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
                className="rounded border-gray-300"
              />
              Obligatorio
            </label>
            {formError ? (
              <p className="text-sm text-red-700 md:col-span-3">{formError}</p>
            ) : null}
            <div className="md:col-span-3">
              <Button
                type="submit"
                disabled={busy}
                className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {busy ? "Creando…" : "Crear grupo"}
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
        ) : groups.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">Todavía no hay grupos de modificadores.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {groups.map((g) => (
              <div key={g.id_modifier_group} className="p-4">
                <button
                  onClick={() => toggleExpand(g)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <span className="font-medium text-gray-900">{g.name}</span>{" "}
                    <span className="text-xs text-gray-500">
                      {g.selection_type} · {g.is_required ? "obligatorio" : "opcional"}
                    </span>
                  </div>
                  <span className="text-xs text-brand-700">
                    {expanded === g.id_modifier_group ? "Ocultar" : "Ver opciones"}
                  </span>
                </button>

                {expanded === g.id_modifier_group ? (
                  <div className="mt-3 space-y-2 rounded-md border border-gray-100 bg-gray-50 p-3">
                    {(options[g.id_modifier_group] ?? []).map((opt) => (
                      <div key={opt.id_modifier} className="flex justify-between text-sm">
                        <span>{opt.name}</span>
                        <span className="text-gray-500">
                          +L {Number(opt.extra_price).toFixed(2)}
                        </span>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-2">
                      <input
                        value={optionName}
                        onChange={(e) => setOptionName(e.target.value)}
                        placeholder="Nueva opción"
                        className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={optionPrice}
                        onChange={(e) => setOptionPrice(e.target.value)}
                        className="w-24 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                      />
                      <button
                        onClick={() => handleAddOption(g.id_modifier_group)}
                        className="text-xs text-brand-700 hover:underline"
                      >
                        + Agregar
                      </button>
                    </div>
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
