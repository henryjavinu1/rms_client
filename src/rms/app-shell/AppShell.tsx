import type { ReactNode } from "react";
import { AuthGuard } from "@/rms/auth/AuthGuard";
import { Topbar } from "./Topbar";
import { NavBar } from "./NavBar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen overflow-x-hidden bg-gray-50">
        <Topbar />
        <NavBar />
        <main className="p-6">{children}</main>
      </div>
    </AuthGuard>
  );
}
