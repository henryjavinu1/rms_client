"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { fetchAreas, createArea } from "@/rms/tables/areas.service";
import type { AreaRow } from "@/rms/tables/areas.types";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { OrderPanel } from "@/rms/tables/OrderPanel";
import { TableStatusPill } from "@/rms/tables/TableStatusPill";
import { createTable, fetchTablesFloor } from "@/rms/tables/tables.service";
import type { TableFloorRow } from "@/rms/tables/tables.types";

export default function MesasPage() {
  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [tables, setTables] = useState<TableFloorRow[]>([]);
  const [activeAreaId, setActiveAreaId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedTable, setSelectedTable] = useState<TableFloorRow | null>(null);

  const [newAreaName, setNewAreaName] = useState("");
  const [creatingArea, setCreatingArea] = useState(false);
  const [areaError, setAreaError] = useState<string | null>(null);

  const [showNewTable, setShowNewTable] = useState(false);
  const [tableNumber, setTableNumber] = useState(1);
  const [tableCapacity, setTableCapacity] = useState(4);
  const [creatingTable, setCreatingTable] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);

  async function loadFloor() {
    setLoading(true);
    setError(null);
    try {
      const [areasData, tablesData] = await Promise.all([
        fetchAreas(ACTIVE_BRANCH_ID),
        fetchTablesFloor(ACTIVE_BRANCH_ID),
      ]);
      setAreas(areasData);
      setTables(tablesData);
      setActiveAreaId((prev) => prev ?? areasData[0]?.id_area ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el salón.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFloor();
  }, []);

  async function handleCreateArea(e: FormEvent) {
    e.preventDefault();
    setCreatingArea(true);
    setAreaError(null);
    try {
      await createArea({
        idBranch: ACTIVE_BRANCH_ID,
        name: newAreaName.trim(),
        displayOrder: areas.length,
      });
      setNewAreaName("");
      await loadFloor();
    } catch (err) {
      setAreaError(err instanceof Error ? err.message : "No se pudo crear el área.");
    } finally {
      setCreatingArea(false);
    }
  }

  async function handleCreateTable(e: FormEvent) {
    e.preventDefault();
    if (!activeAreaId) return;
    setCreatingTable(true);
    setTableError(null);
    try {
      await createTable({
        idBranch: ACTIVE_BRANCH_ID,
        idArea: activeAreaId,
        number: tableNumber,
        capacity: tableCapacity,
      });
      setShowNewTable(false);
      await loadFloor();
    } catch (err) {
      setTableError(err instanceof Error ? err.message : "No se pudo crear la mesa.");
    } finally {
      setCreatingTable(false);
    }
  }

  const tablesInArea = tables.filter((t) => t.id_area === activeAreaId);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mesas y pedidos</h1>
        <p className="mt-1 text-sm text-gray-500">Estado del salón en vivo</p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : areas.length === 0 ? (
        <Card className="max-w-md">
          <p className="mb-3 text-sm text-gray-700">
            Todavía no hay áreas configuradas para esta sucursal. Creá la primera para empezar a
            agregar mesas.
          </p>
          <form onSubmit={handleCreateArea} className="flex gap-2">
            <input
              required
              value={newAreaName}
              onChange={(e) => setNewAreaName(e.target.value)}
              placeholder="Nombre del área, ej. Salón"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <Button
              type="submit"
              disabled={creatingArea}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {creatingArea ? "Creando…" : "+ Nueva área"}
            </Button>
          </form>
          {areaError ? <p className="mt-2 text-sm text-red-700">{areaError}</p> : null}
        </Card>
      ) : (
        <div className="flex gap-6">
          <div className="flex-1">
            {areas.length > 1 ? (
              <div className="mb-4 flex gap-2">
                {areas.map((area) => (
                  <button
                    key={area.id_area}
                    onClick={() => setActiveAreaId(area.id_area)}
                    className={`rounded-full px-3 py-1 text-sm font-medium ${
                      activeAreaId === area.id_area
                        ? "bg-brand-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {area.name}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {tablesInArea.map((table) => (
                <button
                  key={table.id_table}
                  onClick={() => setSelectedTable(table)}
                  className={`rounded-lg border p-3 text-left hover:border-brand-400 ${
                    selectedTable?.id_table === table.id_table
                      ? "border-brand-600 ring-1 ring-brand-600"
                      : "border-gray-200"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-gray-900">Mesa {table.number}</span>
                    <TableStatusPill status={table.status} />
                  </div>
                  <p className="text-xs text-gray-500">{table.capacity} personas</p>
                  {table.id_order ? (
                    <p className="text-xs text-gray-500">
                      {table.guests ?? "—"} comensales
                      {table.total != null ? ` · L ${Number(table.total).toFixed(2)}` : ""}
                    </p>
                  ) : null}
                </button>
              ))}

              <div className="rounded-lg border border-dashed border-gray-300 p-3">
                {showNewTable ? (
                  <form onSubmit={handleCreateTable} className="space-y-2">
                    <input
                      type="number"
                      min={1}
                      value={tableNumber}
                      onChange={(e) => setTableNumber(Number(e.target.value))}
                      placeholder="Número"
                      className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                    />
                    <input
                      type="number"
                      min={1}
                      value={tableCapacity}
                      onChange={(e) => setTableCapacity(Number(e.target.value))}
                      placeholder="Capacidad"
                      className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                    />
                    {tableError ? <p className="text-xs text-red-700">{tableError}</p> : null}
                    <div className="flex gap-1">
                      <Button
                        type="submit"
                        disabled={creatingTable}
                        className="border-brand-600 bg-brand-600 text-xs text-white hover:bg-brand-700"
                      >
                        Crear
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setShowNewTable(false)}
                        className="text-xs"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setShowNewTable(true)}
                    className="flex h-full w-full items-center justify-center text-sm text-gray-400 hover:text-brand-600"
                  >
                    + Nueva mesa
                  </button>
                )}
              </div>
            </div>
          </div>

          {selectedTable ? (
            <div className="w-80 shrink-0">
              <OrderPanel
                table={selectedTable}
                otherTables={tables.filter((t) => t.id_table !== selectedTable.id_table)}
                onClose={() => setSelectedTable(null)}
                onFloorChanged={loadFloor}
              />
            </div>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
