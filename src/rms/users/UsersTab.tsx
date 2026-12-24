"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import type { RoleRow } from "./roles.types";
import { createUser, fetchEmployeesWithoutUser, fetchUsers } from "./users.service";
import type { EmployeeWithoutUser, UserRow } from "./users.types";
import { UserStatePill } from "./UserStatePill";

export function UsersTab({ roles }: { roles: RoleRow[] }) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [employees, setEmployees] = useState<EmployeeWithoutUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [idEmployee, setIdEmployee] = useState("");
  const [idRole, setIdRole] = useState("");
  const [nickName, setNickName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [tempPasswordNotice, setTempPasswordNotice] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [usersData, employeesData] = await Promise.all([
        fetchUsers(),
        fetchEmployeesWithoutUser(),
      ]);
      setUsers(usersData);
      setEmployees(employeesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar la información.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const result = await createUser({
        idEmployee,
        idRole,
        nickName: nickName.trim() || undefined,
        password: password.trim() || undefined,
      });

      if (!password.trim()) {
        setTempPasswordNotice(
          `Usuario "${result.o_nick_name}" creado. Contraseña temporal: ${result.o_temp_password}`,
        );
      } else {
        setTempPasswordNotice(`Usuario "${result.o_nick_name}" creado.`);
      }

      setIdEmployee("");
      setIdRole("");
      setNickName("");
      setPassword("");
      setShowForm(false);
      await loadAll();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo crear el usuario.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">{users.length} usuarios</p>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nuevo usuario
        </Button>
      </div>

      {tempPasswordNotice ? (
        <div className="mb-4 rounded-md border-l-4 border-green-400 bg-green-50 px-4 py-3 text-sm text-green-800">
          {tempPasswordNotice}
        </div>
      ) : null}

      {showForm ? (
        <Card className="mb-4">
          {employees.length === 0 ? (
            <p className="text-sm text-gray-500">
              No hay empleados sin usuario asignado. Creá un empleado primero.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Empleado</label>
                <select
                  required
                  value={idEmployee}
                  onChange={(e) => setIdEmployee(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="">Seleccionar…</option>
                  {employees.map((emp) => (
                    <option key={emp.id_employee} value={emp.id_employee}>
                      {emp.full_name} · {emp.dni}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Rol</label>
                <select
                  required
                  value={idRole}
                  onChange={(e) => setIdRole(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="">Seleccionar…</option>
                  {roles.map((role) => (
                    <option key={role.id_role} value={role.id_role}>
                      {role.role_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Usuario (opcional)
                </label>
                <input
                  value={nickName}
                  onChange={(e) => setNickName(e.target.value)}
                  placeholder="Se genera automáticamente si se deja vacío"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Contraseña (opcional)
                </label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Se genera automáticamente si se deja vacío"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>

              {formError ? (
                <p className="md:col-span-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </p>
              ) : null}

              <div className="md:col-span-2">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {submitting ? "Creando…" : "Crear usuario"}
                </Button>
              </div>
            </form>
          )}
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
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Empleado</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id_user} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{u.nick_name}</td>
                  <td className="px-4 py-3 text-gray-700">{u.employee_full_name}</td>
                  <td className="px-4 py-3 text-gray-700">{u.role_name}</td>
                  <td className="px-4 py-3">
                    <UserStatePill state={u.state} />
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
