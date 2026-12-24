"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import {
  createSupplier,
  createSupplierBankAccount,
  createSupplierContact,
  fetchSupplierBankAccounts,
  fetchSupplierContacts,
  fetchSuppliers,
} from "./compras.service";
import type { SupplierBankAccount, SupplierContact, SupplierRow } from "./compras.types";

export function ProveedoresTab() {
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [taxIdentifier, setTaxIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [contactName, setContactName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [selected, setSelected] = useState<SupplierRow | null>(null);
  const [contacts, setContacts] = useState<SupplierContact[]>([]);
  const [bankAccounts, setBankAccounts] = useState<SupplierBankAccount[]>([]);
  const [newContactName, setNewContactName] = useState("");
  const [newBankName, setNewBankName] = useState("");
  const [newAccountNumber, setNewAccountNumber] = useState("");

  async function loadSuppliers() {
    setLoading(true);
    setError(null);
    try {
      setSuppliers(await fetchSuppliers());
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar los proveedores.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, []);

  async function openSupplier(s: SupplierRow) {
    setSelected(s);
    const [c, b] = await Promise.all([
      fetchSupplierContacts(s.id_supplier),
      fetchSupplierBankAccounts(s.id_supplier),
    ]);
    setContacts(c);
    setBankAccounts(b);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const idSupplier = await createSupplier({
        name: name.trim(),
        businessName: businessName.trim(),
        taxIdentifier: taxIdentifier.trim(),
        phone: phone.trim() || undefined,
      });
      if (contactName.trim()) {
        await createSupplierContact(idSupplier, { name: contactName.trim() });
      }
      setName("");
      setBusinessName("");
      setTaxIdentifier("");
      setPhone("");
      setContactName("");
      setShowForm(false);
      await loadSuppliers();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "No se pudo crear el proveedor.");
    } finally {
      setCreating(false);
    }
  }

  async function handleAddContact() {
    if (!selected || !newContactName.trim()) return;
    await createSupplierContact(selected.id_supplier, { name: newContactName.trim() });
    setNewContactName("");
    setContacts(await fetchSupplierContacts(selected.id_supplier));
  }

  async function handleAddBankAccount() {
    if (!selected || !newBankName.trim() || !newAccountNumber.trim()) return;
    await createSupplierBankAccount(selected.id_supplier, {
      bankName: newBankName.trim(),
      accountNumber: newAccountNumber.trim(),
    });
    setNewBankName("");
    setNewAccountNumber("");
    setBankAccounts(await fetchSupplierBankAccounts(selected.id_supplier));
  }

  return (
    <div className="flex gap-6">
      <div className="flex-1">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm text-gray-500">{suppliers.length} proveedores</p>
          <Button
            onClick={() => setShowForm((v) => !v)}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
          >
            + Nuevo proveedor
          </Button>
        </div>

        {showForm ? (
          <Card className="mb-4">
            <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-gray-700">Nombre comercial</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700">Razón social</label>
                <input
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700">RTN</label>
                <input
                  required
                  value={taxIdentifier}
                  onChange={(e) => setTaxIdentifier(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700">Teléfono</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700">
                  Contacto (opcional)
                </label>
                <input
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Nombre del contacto"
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
                {creating ? "Creando…" : "Crear proveedor"}
              </Button>
            </form>
          </Card>
        ) : null}

        <Card className="p-0">
          {loading ? (
            <p className="p-4 text-sm text-gray-500">Cargando…</p>
          ) : error ? (
            <p className="p-4 text-sm text-red-700">{error}</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">RTN</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr
                    key={s.id_supplier}
                    onClick={() => openSupplier(s)}
                    className="cursor-pointer border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3 text-gray-700">{s.tax_identifier}</td>
                    <td className="px-4 py-3 text-gray-700">{s.phone ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          s.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {s.is_active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      {selected ? (
        <div className="w-72 shrink-0 space-y-3">
          <Card>
            <p className="mb-2 text-sm font-semibold text-gray-900">{selected.name}</p>
            <p className="mb-3 text-xs font-medium text-gray-500">Contactos</p>
            <div className="mb-2 space-y-1">
              {contacts.length === 0 ? (
                <p className="text-xs text-gray-400">Sin contactos.</p>
              ) : (
                contacts.map((c) => (
                  <p key={c.id_contact} className="text-sm text-gray-700">
                    {c.name} {c.phone ? `· ${c.phone}` : ""}
                  </p>
                ))
              )}
            </div>
            <div className="flex gap-1">
              <input
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                placeholder="Nombre"
                className="flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs"
              />
              <button
                type="button"
                onClick={handleAddContact}
                className="rounded-md border border-gray-300 px-2 text-xs hover:bg-gray-50"
              >
                +
              </button>
            </div>
          </Card>

          <Card>
            <p className="mb-2 text-xs font-medium text-gray-500">Cuentas bancarias</p>
            <div className="mb-2 space-y-1">
              {bankAccounts.length === 0 ? (
                <p className="text-xs text-gray-400">Sin cuentas.</p>
              ) : (
                bankAccounts.map((b) => (
                  <p key={b.id_account} className="text-sm text-gray-700">
                    {b.bank_name} · {b.account_number}
                  </p>
                ))
              )}
            </div>
            <div className="space-y-1">
              <input
                value={newBankName}
                onChange={(e) => setNewBankName(e.target.value)}
                placeholder="Banco"
                className="w-full rounded-md border border-gray-300 px-2 py-1 text-xs"
              />
              <div className="flex gap-1">
                <input
                  value={newAccountNumber}
                  onChange={(e) => setNewAccountNumber(e.target.value)}
                  placeholder="No. de cuenta"
                  className="flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddBankAccount}
                  className="rounded-md border border-gray-300 px-2 text-xs hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
