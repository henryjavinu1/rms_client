import type { UserState } from "./users.types";

const classes: Record<UserState, string> = {
  ACTIVO: "bg-green-100 text-green-700",
  BLOQUEADO: "bg-red-100 text-red-700",
  INACTIVO: "bg-gray-200 text-gray-600",
};

export function UserStatePill({ state }: { state: UserState }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${classes[state]}`}>
      {state.charAt(0) + state.slice(1).toLowerCase()}
    </span>
  );
}
