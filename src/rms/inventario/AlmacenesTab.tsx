"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import {
  createInternalLocation,
  createUnit,
  createWarehouse,
  createWarehouseType,
  fetchInternalLocations,
  fetchUnits,
  fetchWarehouses,
  fetchWarehouseTypes,
} from "./inventario.service";
import type { InternalLocation, Unit, Warehouse, WarehouseType } from "./inventario.types";

export function AlmacenesTab() {
  const [types, setTypes] = useState<WarehouseType[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [locations, setLocations] = useState<InternalLocation[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

  const [newTypeName, setNewTypeName] = useState("");
  const [newWhName, setNewWhName] = useState("");
  const [newWhType, setNewWhType] = useState("");
  const [newLocWarehouse, setNewLocWarehouse] = useState("");
  const [newLocName, setNewLocName] = useState("");
  const [newLocCode, setNewLocCode] = useState("");
  const [newUnitName, setNewUnitName] = useState("");
  const [newUnitAbbr, setNewUnitAbbr] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const [t, w, u] = await Promise.all([fetchWarehouseTypes(), fetchWarehouses(), fetchUnits()]);
    setTypes(t);
    setWarehouses(w);
    setUnits(u);
    if (w[0]) setLocations(await fetchInternalLocations(w[0].id_warehouse));
  }

  useEffect(() => {
    reload();
  }, []);

  async function handleCreateType(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createWarehouseType(newTypeName.trim());
      setNewTypeName("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el tipo.");
    }
  }

  async function handleCreateWarehouse(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createWarehouse({
        idBranch: ACTIVE_BRANCH_ID,
        idWarehouseType: newWhType,
        name: newWhName.trim(),
      });
      setNewWhName("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el almacén.");
    }
  }

  async function handleCreateLocation(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createInternalLocation({
        idWarehouse: newLocWarehouse,
        name: newLocName.trim(),
        code: newLocCode.trim(),
      });
      setNewLocName("");
      setNewLocCode("");
      setLocations(await fetchInternalLocations(newLocWarehouse));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la ubicación.");
    }
  }

  async function handleCreateUnit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createUnit({ name: newUnitName.trim(), abbreviation: newUnitAbbr.trim() });
      setNewUnitName("");
      setNewUnitAbbr("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la unidad.");
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {error ? <p className="text-sm text-red-700 md:col-span-2">{error}</p> : null}

      <Card>
        <p className="mb-2 text-sm font-semibold text-gray-900">Tipos de almacén</p>
        <ul className="mb-2 space-y-1 text-sm text-gray-700">
          {types.map((t) => (
            <li key={t.id_warehouse_type}>{t.name}</li>
          ))}
        </ul>
        <form onSubmit={handleCreateType} className="flex gap-2">
          <input
            required
            value={newTypeName}
            onChange={(e) => setNewTypeName(e.target.value)}
            placeholder="Nombre"
            className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
          <Button type="submit" className="text-xs">
            + Agregar
          </Button>
        </form>
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold text-gray-900">Almacenes</p>
        <ul className="mb-2 space-y-1 text-sm text-gray-700">
          {warehouses.map((w) => (
            <li key={w.id_warehouse}>
              {w.name} <span className="text-gray-400">· {w.type_name}</span>
            </li>
          ))}
        </ul>
        <form onSubmit={handleCreateWarehouse} className="flex gap-2">
          <select
            required
            value={newWhType}
            onChange={(e) => setNewWhType(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          >
            <option value="">Tipo…</option>
            {types.map((t) => (
              <option key={t.id_warehouse_type} value={t.id_warehouse_type}>
                {t.name}
              </option>
            ))}
          </select>
          <input
            required
            value={newWhName}
            onChange={(e) => setNewWhName(e.target.value)}
            placeholder="Nombre"
            className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
          <Button type="submit" className="text-xs">
            + Agregar
          </Button>
        </form>
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold text-gray-900">Ubicaciones internas</p>
        <ul className="mb-2 space-y-1 text-sm text-gray-700">
          {locations.map((l) => (
            <li key={l.id_internal_location}>
              {l.name} <span className="text-gray-400">({l.code})</span>
            </li>
          ))}
        </ul>
        <form onSubmit={handleCreateLocation} className="flex flex-wrap gap-2">
          <select
            required
            value={newLocWarehouse}
            onChange={(e) => setNewLocWarehouse(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          >
            <option value="">Almacén…</option>
            {warehouses.map((w) => (
              <option key={w.id_warehouse} value={w.id_warehouse}>
                {w.name}
              </option>
            ))}
          </select>
          <input
            required
            value={newLocName}
            onChange={(e) => setNewLocName(e.target.value)}
            placeholder="Nombre"
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
          <input
            required
            value={newLocCode}
            onChange={(e) => setNewLocCode(e.target.value)}
            placeholder="Código"
            className="w-24 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
          <Button type="submit" className="text-xs">
            + Agregar
          </Button>
        </form>
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold text-gray-900">Unidades</p>
        <ul className="mb-2 space-y-1 text-sm text-gray-700">
          {units.map((u) => (
            <li key={u.id_unit}>
              {u.name} <span className="text-gray-400">({u.abbreviation})</span>
            </li>
          ))}
        </ul>
        <form onSubmit={handleCreateUnit} className="flex gap-2">
          <input
            required
            value={newUnitName}
            onChange={(e) => setNewUnitName(e.target.value)}
            placeholder="Nombre"
            className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
          <input
            required
            value={newUnitAbbr}
            onChange={(e) => setNewUnitAbbr(e.target.value)}
            placeholder="Abrev."
            className="w-20 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
          <Button type="submit" className="text-xs">
            + Agregar
          </Button>
        </form>
      </Card>
    </div>
  );
}
