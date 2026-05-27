"use client";

import { useApp } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FolderKanban,
  Users,
  CheckSquare,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  PlayCircle,
} from "lucide-react";

export function ResumenView() {
  const { projects, members, tasks } = useApp();

  // Project metrics
  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.status === "active").length;
  const completedProjects = projects.filter((p) => p.status === "completed").length;
  const pausedProjects = projects.filter((p) => p.status === "paused").length;

  // Member metrics
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.isActive).length;

  // Task metrics
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((t) => t.status === "todo").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress").length;
  const doneTasks = tasks.filter((t) => t.status === "done").length;
  const blockedTasks = tasks.filter((t) => t.status === "blocked").length;
  const criticalTasks = tasks.filter(
    (t) => t.priority === "critical" && t.status !== "done"
  ).length;

  const statCards = [
    {
      title: "Total Proyectos",
      value: totalProjects,
      icon: FolderKanban,
      sub: `${activeProjects} activos · ${completedProjects} completados`,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      title: "Miembros del Equipo",
      value: totalMembers,
      icon: Users,
      sub: `${activeMembers} activos · ${totalMembers - activeMembers} inactivos`,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Total Tareas",
      value: totalTasks,
      icon: CheckSquare,
      sub: `${doneTasks} completadas · ${inProgressTasks} en progreso`,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Tareas Críticas",
      value: criticalTasks,
      icon: AlertTriangle,
      sub: `${blockedTasks} bloqueadas`,
      color: "text-rose-500",
      bg: "bg-rose-500/10",
    },
  ];

  const taskDistribution = [
    {
      label: "Por hacer",
      count: todoTasks,
      icon: Clock,
      color: "bg-slate-500",
      badge: "secondary",
    },
    {
      label: "En progreso",
      count: inProgressTasks,
      icon: PlayCircle,
      color: "bg-blue-500",
      badge: "default",
    },
    {
      label: "Completadas",
      count: doneTasks,
      icon: CheckCircle2,
      color: "bg-emerald-500",
      badge: "default",
    },
    {
      label: "Bloqueadas",
      count: blockedTasks,
      icon: XCircle,
      color: "bg-rose-500",
      badge: "destructive",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ title, value, icon: Icon, sub, color, bg }) => (
          <Card
            key={title}
            className="border-border/60 hover:shadow-md hover:shadow-primary/5 transition-shadow"
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    {title}
                  </p>
                  <p className="text-3xl font-bold mt-1 text-foreground">
                    {value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{sub}</p>
                </div>
                <div className={`p-2.5 rounded-xl ${bg}`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Distribución de tareas */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Distribución de Tareas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {taskDistribution.map(({ label, count, color }) => {
              const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
              return (
                <div key={label}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-foreground">{label}</span>
                    <span className="text-sm font-semibold text-foreground">
                      {count}{" "}
                      <span className="text-muted-foreground font-normal">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Estado de Proyectos */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-primary" />
              Estado de Proyectos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Activos", count: activeProjects, color: "bg-emerald-500" },
              { label: "En pausa", count: pausedProjects, color: "bg-amber-500" },
              { label: "Completados", count: completedProjects, color: "bg-blue-500" },
            ].map(({ label, count, color }) => {
              const pct =
                totalProjects > 0
                  ? Math.round((count / totalProjects) * 100)
                  : 0;
              return (
                <div key={label}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-foreground">{label}</span>
                    <span className="text-sm font-semibold text-foreground">
                      {count}{" "}
                      <span className="text-muted-foreground font-normal">
                        ({pct}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <Separator className="my-2" />

            {/* Recent tasks */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
                Tareas críticas pendientes
              </p>
              {tasks
                .filter(
                  (t) => t.priority === "critical" && t.status !== "done"
                )
                .slice(0, 3)
                .map((t) => (
                  <div
                    key={t.taskId}
                    className="flex items-start gap-2 py-1.5 border-b border-border/40 last:border-0"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500 mt-0.5 shrink-0" />
                    <span className="text-xs text-foreground leading-tight">
                      {t.description}
                    </span>
                    <Badge
                      variant="destructive"
                      className="ml-auto text-[10px] py-0 px-1 h-4 shrink-0"
                    >
                      {t.status}
                    </Badge>
                  </div>
                ))}
              {criticalTasks === 0 && (
                <p className="text-xs text-muted-foreground">
                  Sin tareas críticas pendientes ✓
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick team overview */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Resumen del Equipo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {["admin", "manager", "developer", "designer", "qa"].map(
              (role) => {
                const count = members.filter((m) => m.role === role).length;
                return (
                  <div
                    key={role}
                    className="flex items-center gap-2 bg-muted/50 border border-border/60 rounded-lg px-3 py-2"
                  >
                    <span className="text-xs font-semibold text-foreground capitalize">
                      {role}
                    </span>
                    <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">
                      {count}
                    </Badge>
                  </div>
                );
              }
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
