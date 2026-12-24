"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { createPrinter, fetchPrinters } from "./configuracion.service";
import type {
  PrinterConnectionType,
  PrinterPaperWidth,
  PrinterRow,
  PrinterUsage,
} from "./configuracion.types";

const CONNECTION_TYPES: PrinterConnectionType[] = ["USB", "RED", "BLUETOOTH"];
const PAPER_WIDTHS: PrinterPaperWidth[] = [58, 80];
const USAGES: PrinterUsage[] = ["RECIBO", "COMANDA", "FACTURA"];

export function PrintersTab() {
  const [printers, setPrinters] = useState<PrinterRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [connectionType, setConnectionType] = useState<PrinterConnectionType>("USB");
  const [paperWidth, setPaperWidth] = useState<PrinterPaperWidth>(80);
  const [usage, setUsage] = useState<PrinterUsage>("RECIBO");
  const [address, setAddress] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function loadPrinters() {
    setLoading(true);
    setError(null);
    try {
      setPrinters(await fetchPrinters(ACTIVE_BRANCH_ID));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las impresoras.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPrinters();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      await createPrinter({
        idBranch: ACTIVE_BRANCH_ID,
        name: name.trim(),
        connectionType,
        paperWidth,
        usage,
        address: address.trim() || undefined,
      });
      setName("");
      setAddress("");
      setShowForm(false);
      await loadPrinters();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "No se pudo crear la impresora.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-gray-500">{printers.length} impresoras</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nueva impresora
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
              <label className="block text-xs font-medium text-gray-700">Conexión</label>
              <select
                value={connectionType}
                onChange={(e) => setConnectionType(e.target.value as PrinterConnectionType)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              >
                {CONNECTION_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Ancho de papel</label>
              <select
                value={paperWidth}
                onChange={(e) => setPaperWidth(Number(e.target.value) as PrinterPaperWidth)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              >
                {PAPER_WIDTHS.map((w) => (
                  <option key={w} value={w}>
                    {w} mm
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Uso</label>
              <select
                value={usage}
                onChange={(e) => setUsage(e.target.value as PrinterUsage)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              >
                {USAGES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700">
                Dirección (IP, MAC, puerto — opcional)
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            {createError ? (
              <p className="text-sm text-red-700 md:col-span-2">{createError}</p>
            ) : null}
            <Button
              type="submit"
              disabled={creating}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 md:col-span-2"
            >
              {creating ? "Creando…" : "Crear impresora"}
            </Button>
          </form>
        </Card>
      ) : null}

      <Card className="p-0">
        {loading ? (
          <p className="p-4 text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="p-4 text-sm text-red-700">{error}</p>
        ) : printers.length === 0 ? (
          <p className="p-4 text-sm text-gray-400">Sin impresoras registradas.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Conexión</th>
                <th className="px-4 py-3">Papel</th>
                <th className="px-4 py-3">Uso</th>
                <th className="px-4 py-3">Dirección</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {printers.map((p) => (
                <tr key={p.id_printer} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-4 py-3 text-gray-700">{p.connection_type}</td>
                  <td className="px-4 py-3 text-gray-700">{p.paper_width} mm</td>
                  <td className="px-4 py-3 text-gray-700">{p.usage}</td>
                  <td className="px-4 py-3 text-gray-700">{p.address ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {p.is_active ? "Activa" : "Inactiva"}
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
