"use client";

import { useState } from "react";
import { Button } from "@/rms/components/ui/Button";
import { createCustomer, searchCustomers } from "./clientes.service";
import type { CustomerRow } from "./clientes.types";

export function CustomerPicker({
  onPick,
  onCancel,
}: {
  onPick: (customer: { id_customer: string; label: string }) => void;
  onCancel: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CustomerRow[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [firstSurname, setFirstSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleSearch() {
    if (!query.trim()) return;
    setSearching(true);
    setError(null);
    try {
      setResults(await searchCustomers(query.trim()));
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo buscar.");
    } finally {
      setSearching(false);
    }
  }

  async function handleCreate() {
    setCreating(true);
    setError(null);
    try {
      const result = await createCustomer({
        firstName: firstName.trim(),
        firstSurname: firstSurname.trim(),
        phone: phone.trim(),
        address: address.trim(),
        email: email.trim(),
      });
      onPick({
        id_customer: result.o_id_customer,
        label: `${firstName.trim()} ${firstSurname.trim()}`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el cliente.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
      {showCreate ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-700">Nuevo cliente</p>
          <input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Nombre"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            value={firstSurname}
            onChange={(e) => setFirstSurname(e.target.value)}
            placeholder="Apellido"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Teléfono"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Dirección"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <p className="text-xs text-gray-400">
            El correo es obligatorio por un bug de la API (columna NOT NULL sin default pese a
            ser opcional en la validación).
          </p>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleCreate}
              disabled={
                creating ||
                !firstName.trim() ||
                !firstSurname.trim() ||
                !phone.trim() ||
                !address.trim() ||
                !email.trim()
              }
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {creating ? "Creando…" : "Crear y elegir"}
            </Button>
            <Button type="button" onClick={() => setShowCreate(false)}>
              Volver
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Buscar por nombre…"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <Button type="button" onClick={handleSearch} disabled={searching}>
              Buscar
            </Button>
          </div>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {searched && results.length === 0 ? (
            <p className="text-sm text-gray-500">Sin resultados.</p>
          ) : (
            <div className="max-h-40 space-y-1 overflow-y-auto">
              {results.map((c) => (
                <button
                  key={c.id_customer}
                  onClick={() => onPick({ id_customer: c.id_customer, label: c.full_name })}
                  className="flex w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-left text-sm hover:border-brand-400"
                >
                  <span>{c.full_name}</span>
                  <span className="text-gray-500">{c.phone}</span>
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="text-xs text-brand-700 hover:underline"
            >
              + Nuevo cliente
            </button>
            <Button type="button" onClick={onCancel}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
