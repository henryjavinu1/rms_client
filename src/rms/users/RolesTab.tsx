"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { createRole, fetchPermissionsCatalog } from "./roles.service";
import type { PermissionCatalogItem, RoleRow } from "./roles.types";

function groupByModule(items: PermissionCatalogItem[]): Record<string, PermissionCatalogItem[]> {
  return items.reduce<Record<string, PermissionCatalogItem[]>>((acc, item) => {
    (acc[item.module] ??= []).push(item);
    return acc;
  }, {});
}

export function RolesTab({
  roles,
  loading,
  error,
  onRoleCreated,
}: {
  roles: RoleRow[];
  loading: boolean;
  error: string | null;
  onRoleCreated: () => void;
}) {
  const [permissions, setPermissions] = useState<PermissionCatalogItem[]>([]);
  const [permissionsLoading, setPermissionsLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [roleCode, setRoleCode] = useState("");
  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    fetchPermissionsCatalog()
      .then(setPermissions)
      .catch(() => setPermissions([]))
      .finally(() => setPermissionsLoading(false));
  }, []);

  function toggleCode(code: string) {
    setSelectedCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await createRole({
        roleCode: roleCode.trim(),
        roleName: roleName.trim(),
        description: description.trim() || undefined,
        permissionCodes: selectedCodes.size > 0 ? Array.from(selectedCodes) : undefined,
      });
      setRoleCode("");
      setRoleName("");
      setDescription("");
      setSelectedCodes(new Set());
      setShowForm(false);
      onRoleCreated();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo crear el rol.");
    } finally {
      setSubmitting(false);
    }
  }

  const grouped = groupByModule(permissions);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">{roles.length} roles</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nuevo rol
        </Button>
      </div>

      {showForm ? (
        <Card className="mb-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Código</label>
                <input
                  required
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Nombre</label>
                <input
                  required
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Descripción</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">Permisos</p>
              {permissionsLoading ? (
                <p className="text-sm text-gray-500">Cargando catálogo de permisos…</p>
              ) : permissions.length === 0 ? (
                <p className="rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-500">
                  Todavía no hay permisos cargados en el catálogo — el rol se puede crear
                  igual, sin permisos asignados.
                </p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(grouped).map(([module, items]) => (
                    <div key={module}>
                      <p className="mb-1 text-xs font-semibold uppercase text-gray-500">
                        {module}
                      </p>
                      <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
                        {items.map((item) => (
                          <label
                            key={item.id_permission}
                            className="flex items-center gap-2 text-sm text-gray-700"
                          >
                            <input
                              type="checkbox"
                              checked={selectedCodes.has(item.permission_code)}
                              onChange={() => toggleCode(item.permission_code)}
                              className="rounded border-gray-300"
                            />
                            <span className="font-mono text-xs">{item.permission_code}</span>
                            <span className="text-gray-500">— {item.name_permission}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formError ? (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
            ) : null}

            <Button
              type="submit"
              disabled={submitting}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? "Creando…" : "Crear rol"}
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
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3">Permisos</th>
                <th className="px-4 py-3">Usuarios</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((r) => (
                <tr key={r.id_role} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{r.role_code}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{r.role_name}</td>
                  <td className="px-4 py-3 text-gray-500">{r.description ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-700">{r.permission_count}</td>
                  <td className="px-4 py-3 text-gray-700">{r.user_count}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.state ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {r.state ? "Activo" : "Inactivo"}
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
