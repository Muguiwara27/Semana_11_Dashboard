"use client";

import { cn } from "@/lib/utils";
import type { MenuSection } from "@/app/dashboard/page";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  CheckSquare,
  Settings,
  Zap,
} from "lucide-react";

interface SidebarProps {
  activeSection: MenuSection;
  onSectionChange: (s: MenuSection) => void;
  isOpen: boolean;
}

const navItems: { id: MenuSection; label: string; icon: React.ElementType }[] =
  [
    { id: "resumen", label: "Resumen", icon: LayoutDashboard },
    { id: "proyectos", label: "Proyectos", icon: FolderKanban },
    { id: "equipo", label: "Equipo", icon: Users },
    { id: "tareas", label: "Tareas", icon: CheckSquare },
    { id: "configuracion", label: "Configuración", icon: Settings },
  ];

export function Sidebar({ activeSection, onSectionChange, isOpen }: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 shrink-0",
        isOpen ? "w-60" : "w-16"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary shrink-0">
          <Zap className="w-4 h-4 text-primary-foreground" />
        </div>
        {isOpen && (
          <span className="font-bold text-sidebar-foreground text-sm tracking-wide">
            ProjectHub
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 p-2 flex-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onSectionChange(id)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left",
              activeSection === id
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
            )}
          >
            <Icon className="w-5 h-5 shrink-0" />
            {isOpen && <span>{label}</span>}
          </button>
        ))}
      </nav>

      {/* Footer */}
      {isOpen && (
        <div className="px-4 py-3 border-t border-sidebar-border">
          <p className="text-xs text-muted-foreground">Semana 11 — shadcn/ui</p>
        </div>
      )}
    </aside>
  );
}
