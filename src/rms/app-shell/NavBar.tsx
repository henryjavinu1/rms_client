"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav.config";

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="flex w-full items-center justify-start gap-2 overflow-x-auto border-b border-gray-200 bg-white px-4 py-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.path;

        return (
          <Link
            key={item.key}
            href={item.path}
            className={`relative flex min-w-[88px] flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              isActive
                ? "bg-brand-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            {item.badge ? (
              <span className="absolute -top-1 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                {item.badge}
              </span>
            ) : null}
            <Icon size={18} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
