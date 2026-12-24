"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { createFiscalAuthorization, fetchFiscalAuthorizations } from "./configuracion.service";
import type { FiscalAuthorizationRow, FiscalDocumentType } from "./configuracion.types";

const DOCUMENT_TYPES: FiscalDocumentType[] = ["FACTURA", "NOTA_CREDITO", "NOTA_DEBITO"];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function oneYearFromTodayIso(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

export function FiscalAuthorizationsTab() {
  const [authorizations, setAuthorizations] = useState<FiscalAuthorizationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [cai, setCai] = useState("");
  const [establishmentNumber, setEstablishmentNumber] = useState("001");
  const [emissionPoint, setEmissionPoint] = useState("001");
  const [registerNumber, setRegisterNumber] = useState("01");
  const [rangeStart, setRangeStart] = useState("00000001");
  const [rangeEnd, setRangeEnd] = useState("00100000");
  const [authorizationDate, setAuthorizationDate] = useState(todayIso());
  const [expirationDate, setExpirationDate] = useState(oneYearFromTodayIso());
  const [documentType, setDocumentType] = useState<FiscalDocumentType>("FACTURA");
  const [notes, setNotes] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function loadAuthorizations() {
    setLoading(true);
    setError(null);
    try {
      setAuthorizations(await fetchFiscalAuthorizations(ACTIVE_BRANCH_ID));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudieron cargar las autorizaciones fiscales.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAuthorizations();
  }, []);

  const hasActiveAuthorization = authorizations.some((a) => a.is_active && !a.is_expired);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      await createFiscalAuthorization({
        idBranch: ACTIVE_BRANCH_ID,
        cai: cai.trim(),
        establishmentNumber: establishmentNumber.trim(),
        emissionPoint: emissionPoint.trim(),
        registerNumber: registerNumber.trim(),
        rangeStart: rangeStart.trim(),
        rangeEnd: rangeEnd.trim(),
        authorizationDate,
        expirationDate,
        documentType,
        isActive: true,
        notes: notes.trim() || undefined,
      });
      setCai("");
      setNotes("");
      setShowForm(false);
      await loadAuthorizations();
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "No se pudo crear la autorización fiscal (CAI).",
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      {!loading && !hasActiveAuthorization ? (
        <div className="mb-4 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="text-sm font-semibold text-red-800">
              Esta sucursal no tiene una autorización fiscal (CAI) activa
            </p>
            <p className="mt-1 text-sm text-red-700">
              Sin una autorización activa, Facturación no puede emitir documentos tipo FACTURA.
              Cree una autorización abajo con los datos entregados por la SAR para habilitar la
              emisión de facturas.
            </p>
          </div>
        </div>
      ) : null}

      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-gray-500">{authorizations.length} autorizaciones</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nueva autorización (CAI)
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-gray-700">CAI</label>
              <input
                required
                value={cai}
                onChange={(e) => setCai(e.target.value)}
                placeholder="Código de autorización emitido por la SAR"
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Establecimiento</label>
              <input
                required
                value={establishmentNumber}
                onChange={(e) => setEstablishmentNumber(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Punto de emisión</label>
              <input
                required
                value={emissionPoint}
                onChange={(e) => setEmissionPoint(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">No. de caja</label>
              <input
                required
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Rango inicial</label>
              <input
                required
                value={rangeStart}
                onChange={(e) => setRangeStart(e.target.value.replace(/\D/g, ""))}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Rango final</label>
              <input
                required
                value={rangeEnd}
                onChange={(e) => setRangeEnd(e.target.value.replace(/\D/g, ""))}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Tipo de documento</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value as FiscalDocumentType)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              >
                {DOCUMENT_TYPES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">
                Fecha de autorización
              </label>
              <input
                type="date"
                required
                value={authorizationDate}
                onChange={(e) => setAuthorizationDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">Fecha de vencimiento</label>
              <input
                type="date"
                required
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-gray-700">Notas (opcional)</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
              />
            </div>
            {createError ? (
              <p className="text-sm text-red-700 md:col-span-3">{createError}</p>
            ) : null}
            <Button
              type="submit"
              disabled={creating}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 md:col-span-3"
            >
              {creating ? "Creando…" : "Crear autorización"}
            </Button>
          </form>
        </Card>
      ) : null}

      <Card className="p-0">
        {loading ? (
          <p className="p-4 text-sm text-gray-500">Cargando…</p>
        ) : error ? (
          <p className="p-4 text-sm text-red-700">{error}</p>
        ) : authorizations.length === 0 ? (
          <p className="p-4 text-sm text-gray-400">Sin autorizaciones fiscales registradas.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                <th className="px-4 py-3">CAI</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Rango</th>
                <th className="px-4 py-3">Vencimiento</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {authorizations.map((a) => (
                <tr
                  key={a.id_fiscal_authorization}
                  className="border-b border-gray-100 last:border-0"
                >
                  <td className="px-4 py-3 font-mono text-xs text-gray-900">{a.cai}</td>
                  <td className="px-4 py-3 text-gray-700">{a.document_type}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">
                    {a.range_start} – {a.range_end}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {new Date(a.expiration_date).toLocaleDateString("es-HN")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        a.is_active && !a.is_expired
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {a.is_active && !a.is_expired ? "Activa" : a.is_expired ? "Vencida" : "Inactiva"}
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
