"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { ResumenView } from "@/components/dashboard/ResumenView";
import { ProyectosView } from "@/components/dashboard/ProyectosView";
import { EquipoView } from "@/components/dashboard/EquipoView";
import { TareasView } from "@/components/dashboard/TareasView";
import { ConfiguracionView } from "@/components/dashboard/ConfiguracionView";

export type MenuSection =
  | "resumen"
  | "proyectos"
  | "equipo"
  | "tareas"
  | "configuracion";

export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState<MenuSection>("resumen");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderView = () => {
    switch (activeSection) {
      case "resumen":
        return <ResumenView />;
      case "proyectos":
        return <ProyectosView />;
      case "equipo":
        return <EquipoView />;
      case "tareas":
        return <TareasView />;
      case "configuracion":
        return <ConfiguracionView />;
    }
  };

  const sectionTitles: Record<MenuSection, string> = {
    resumen: "Resumen General",
    proyectos: "Proyectos",
    equipo: "Equipo",
    tareas: "Tareas",
    configuracion: "Configuración",
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isOpen={sidebarOpen}
      />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header
          title={sectionTitles[activeSection]}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
        />
        <main className="flex-1 overflow-y-auto p-6">{renderView()}</main>
      </div>
    </div>
  );
}
