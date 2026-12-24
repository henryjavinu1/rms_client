import {
  Home,
  Utensils,
  Zap,
  Bell,
  List,
  Package,
  ShoppingCart,
  CreditCard,
  FileText,
  Users,
  BarChart3,
  Shield,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  key: string;
  label: string;
  icon: LucideIcon;
  path: string;
  badge?: number;
};

export const navItems: NavItem[] = [
  { key: "inicio", label: "Inicio", icon: Home, path: "/" },
  { key: "mesas", label: "Mesas y pedidos", icon: Utensils, path: "/mesas" },
  { key: "venta-rapida", label: "Venta rápida", icon: Zap, path: "/venta-rapida" },
  { key: "cocina", label: "Cocina", icon: Bell, badge: 3, path: "/cocina" },
  { key: "menu", label: "Menú", icon: List, path: "/menu" },
  { key: "inventario", label: "Inventario", icon: Package, badge: 2, path: "/inventario" },
  { key: "compras", label: "Compras", icon: ShoppingCart, path: "/compras" },
  { key: "caja", label: "Caja", icon: CreditCard, path: "/caja" },
  { key: "facturacion", label: "Facturación", icon: FileText, path: "/facturacion" },
  { key: "clientes", label: "Clientes", icon: Users, path: "/clientes" },
  { key: "reportes", label: "Reportes", icon: BarChart3, path: "/reportes" },
  { key: "usuarios", label: "Usuarios", icon: Shield, path: "/usuarios" },
  { key: "configuracion", label: "Configuración", icon: Settings, path: "/configuracion" },
];
