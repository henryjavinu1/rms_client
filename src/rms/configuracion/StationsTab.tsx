"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { createStation, fetchPrinters, fetchStations } from "./configuracion.service";
import type { PrinterRow, StationRow } from "./configuracion.types";

export function StationsTab() {
  const [stations, setStations] = useState<StationRow[]>([]);
  const [printers, setPrinters] = useState<PrinterRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [hasScreen, setHasScreen] = useState(false);
  const [idPrinter, setIdPrinter] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [s, p] = await Promise.all([
        fetchStations(ACTIVE_BRANCH_ID),
        fetchPrinters(ACTIVE_BRANCH_ID),
      ]);
      setStations(s);
      setPrinters(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las estaciones.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      await createStation({
        idBranch: ACTIVE_BRANCH_ID,
        name: name.trim(),
        hasScreen,
        idPrinter: idPrinter || undefined,
      });
      setName("");
      setHasScreen(false);
      setIdPrinter("");
      setShowForm(false);
      await loadAll();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "No se pudo crear la estación.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-gray-500">{stations.length} estaciones</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nueva estación
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-gray-700">Nombre</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">
                Impresora asociada (opcional)
              </label>
              <select
                value={idPrinter}
                onChange={(e) => setIdPrinter(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              >
                <option value="">Sin impresora</option>
                {printers.map((p) => (
                  <option key={p.id_printer} value={p.id_printer}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={hasScreen}
                  onChange={(e) => setHasScreen(e.target.checked)}
                  className="rounded border-gray-300"
                />
                Tiene pantalla (KDS)
              </label>
            </div>
            {createError ? (
              <p className="text-sm text-red-700 md:col-span-3">{createError}</p>
            ) : null}
            <Button
              type="submit"
              disabled={creating}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 md:col-span-3"
            >
              {creating ? "Creando…" : "Crear estación"}
            </Button>
          </form>
        </Card>
      ) : null}

      <Card className="p-0">
        {loading ? (
          <p className="p-4 text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="p-4 text-sm text-red-700">{error}</p>
        ) : stations.length === 0 ? (
          <p className="p-4 text-sm text-gray-400">Sin estaciones registradas.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Impresora</th>
                <th className="px-4 py-3">Pantalla</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {stations.map((s) => (
                <tr key={s.id_station} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                  <td className="px-4 py-3 text-gray-700">{s.printer_name ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-700">{s.has_screen ? "Sí" : "No"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        s.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {s.is_active ? "Activa" : "Inactiva"}
                    </span>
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
