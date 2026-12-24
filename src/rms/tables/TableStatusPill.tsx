import { StatusPill } from "@/rms/home/StatusPill";
import type { TableStatus } from "./tables.types";

const LABELS: Record<TableStatus, string> = {
  DISPONIBLE: "Disponible",
  OCUPADA: "Ocupada",
  RESERVADA: "Reservada",
  LIMPIEZA: "Limpieza",
  FUERA_DE_SERVICIO: "Fuera de servicio",
};

const TONES: Record<TableStatus, "available" | "occupied" | "reserved" | "cleaning" | "closed"> = {
  DISPONIBLE: "available",
  OCUPADA: "occupied",
  RESERVADA: "reserved",
  LIMPIEZA: "cleaning",
  FUERA_DE_SERVICIO: "closed",
};

export function TableStatusPill({ status }: { status: string }) {
  const known = status as TableStatus;
  const tone = TONES[known] ?? "closed";
  const label = LABELS[known] ?? status;
  return <StatusPill tone={tone}>{label}</StatusPill>;
}
