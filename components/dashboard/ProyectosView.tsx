"use client";

import { useState } from "react";
import { useApp, Project, ProjectStatus } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Eye,
  Trash2,
  CalendarIcon,
  AlertCircle,
  Users,
  CheckSquare,
} from "lucide-react";
import { format } from "date-fns";
import { es as rdpEs } from "react-day-picker/locale";
import { es } from "date-fns/locale";

const statusConfig: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  active: {
    label: "Activo",
    className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  },
  paused: {
    label: "En Pausa",
    className: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  },
  completed: {
    label: "Completado",
    className: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  },
};

const emptyForm = {
  name: "",
  description: "",
  status: "active" as ProjectStatus,
  startDate: "",
  endDate: "",
  teamMembers: [] as string[],
};

export function ProyectosView() {
  const { projects, members, tasks, addProject, deleteProject } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState<Project | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [errors, setErrors] = useState<string[]>([]);
  const [startOpen, setStartOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);

  const validate = () => {
    const e: string[] = [];
    if (!formData.name.trim()) e.push("El nombre del proyecto es obligatorio.");
    if (!formData.startDate) e.push("La fecha de inicio es obligatoria.");
    if (!formData.endDate) e.push("La fecha de fin es obligatoria.");
    if (
      formData.startDate &&
      formData.endDate &&
      formData.endDate <= formData.startDate
    )
      e.push("La fecha de fin debe ser posterior a la de inicio.");
    return e;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (errs.length) {
      setErrors(errs);
      return;
    }
    setErrors([]);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    addProject(formData);
    setLoading(false);
    setShowForm(false);
    setFormData({ ...emptyForm });
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    deleteProject(deleteId);
    setLoading(false);
    setDeleteId(null);
  };

  const toggleMember = (userId: string) => {
    setFormData((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.includes(userId)
        ? prev.teamMembers.filter((id) => id !== userId)
        : [...prev.teamMembers, userId],
    }));
  };

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {projects.length} proyecto{projects.length !== 1 ? "s" : ""} en total
        </p>
        <Button
          id="add-project-btn"
          onClick={() => { setShowForm(true); setErrors([]); setFormData({ ...emptyForm }); }}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Proyecto
        </Button>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map((p) => {
          const projectTasks = tasks.filter((t) => t.projectId === p.projectId);
          const projectMembers = members.filter((m) =>
            p.teamMembers.includes(m.userId)
          );
          return (
            <Card
              key={p.projectId}
              className="border-border/60 hover:shadow-md hover:shadow-primary/5 transition-shadow"
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-sm font-semibold leading-tight">
                    {p.name}
                  </CardTitle>
                  <Badge className={statusConfig[p.status].className}>
                    {statusConfig[p.status].label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {p.description}
                </p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {projectMembers.length} miembros
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckSquare className="w-3.5 h-3.5" />
                    {projectTasks.length} tareas
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  <span>{p.startDate} → {p.endDate}</span>
                </div>

                {/* Miembros avatares */}
                {projectMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {projectMembers.map((m) => (
                      <Badge
                        key={m.userId}
                        variant="secondary"
                        className="text-[10px] py-0.5 px-2"
                      >
                        {m.name.split(" ")[0]}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-1.5 text-xs"
                    onClick={() => setShowDetail(p)}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Ver Detalles
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs text-destructive hover:bg-destructive/10 border-destructive/30"
                    onClick={() => setDeleteId(p.projectId)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ── Create Dialog ─────────────────────────────────── */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nuevo Proyecto</DialogTitle>
          </DialogHeader>

          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Errores de validación</AlertTitle>
              <AlertDescription>
                <ul className="list-disc list-inside space-y-0.5 text-sm">
                  {errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="proj-name">Nombre *</Label>
              <Input
                id="proj-name"
                placeholder="Nombre del proyecto"
                value={formData.name}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-desc">Descripción</Label>
              <Textarea
                id="proj-desc"
                placeholder="Descripción del proyecto..."
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Estado</Label>
              <Select
                value={formData.status}
                onValueChange={(v) =>
                  setFormData((p) => ({ ...p, status: v as ProjectStatus }))
                }
              >
                <SelectTrigger id="proj-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="paused">En Pausa</SelectItem>
                  <SelectItem value="completed">Completado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Start date */}
              <div className="space-y-1.5">
                <Label>Fecha Inicio *</Label>
                <Popover open={startOpen} onOpenChange={setStartOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id="proj-start-date"
                      variant="outline"
                      className="w-full justify-start gap-2 font-normal"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      {formData.startDate
                        ? format(new Date(formData.startDate + "T00:00:00"), "dd/MM/yyyy", {})
                        : "Seleccionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={
                        formData.startDate
                          ? new Date(formData.startDate + "T00:00:00")
                          : undefined
                      }
                      onSelect={(d) => {
                        if (d) {
                          setFormData((p) => ({
                            ...p,
                            startDate: format(d, "yyyy-MM-dd"),
                          }));
                          setStartOpen(false);
                        }
                      }}
                      locale={es}
                      className="rounded-lg border"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* End date */}
              <div className="space-y-1.5">
                <Label>Fecha Fin *</Label>
                <Popover open={endOpen} onOpenChange={setEndOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id="proj-end-date"
                      variant="outline"
                      className="w-full justify-start gap-2 font-normal"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      {formData.endDate
                        ? format(new Date(formData.endDate + "T00:00:00"), "dd/MM/yyyy", {})
                        : "Seleccionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={
                        formData.endDate
                          ? new Date(formData.endDate + "T00:00:00")
                          : undefined
                      }
                      onSelect={(d) => {
                        if (d) {
                          setFormData((p) => ({
                            ...p,
                            endDate: format(d, "yyyy-MM-dd"),
                          }));
                          setEndOpen(false);
                        }
                      }}
                      locale={es}
                      className="rounded-lg border"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Team members */}
            <div className="space-y-1.5">
              <Label>Miembros del Equipo</Label>
              <div className="flex flex-wrap gap-2 p-3 rounded-lg border border-input bg-background min-h-[60px]">
                {members.map((m) => (
                  <button
                    key={m.userId}
                    type="button"
                    onClick={() => toggleMember(m.userId)}
                    className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                      formData.teamMembers.includes(m.userId)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted text-muted-foreground border-border hover:bg-accent"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
              {formData.teamMembers.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {formData.teamMembers.length} miembro(s) seleccionado(s)
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={loading} className="gap-2">
              {loading && <Spinner className="w-4 h-4" />}
              Crear Proyecto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Detail Dialog ─────────────────────────────────── */}
      {showDetail && (
        <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {showDetail.name}
                <Badge className={statusConfig[showDetail.status].className}>
                  {statusConfig[showDetail.status].label}
                </Badge>
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <p className="text-muted-foreground">{showDetail.description}</p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="text-muted-foreground mb-1">Inicio</p>
                  <p className="font-semibold">{showDetail.startDate}</p>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="text-muted-foreground mb-1">Fin</p>
                  <p className="font-semibold">{showDetail.endDate}</p>
                </div>
              </div>

              <div>
                <p className="font-semibold mb-2 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-primary" /> Miembros del Equipo
                </p>
                {showDetail.teamMembers.length === 0 ? (
                  <p className="text-muted-foreground text-xs">Sin miembros asignados</p>
                ) : (
                  <div className="space-y-1.5">
                    {showDetail.teamMembers.map((uid) => {
                      const m = members.find((x) => x.userId === uid);
                      return m ? (
                        <div
                          key={uid}
                          className="flex items-center gap-2 text-xs p-2 bg-muted/40 rounded-lg"
                        >
                          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                            {m.name[0]}
                          </div>
                          <div>
                            <p className="font-medium">{m.name}</p>
                            <p className="text-muted-foreground">{m.position}</p>
                          </div>
                          <Badge variant="secondary" className="ml-auto text-[10px]">
                            {m.role}
                          </Badge>
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              <div>
                <p className="font-semibold mb-2 flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-primary" /> Tareas del Proyecto
                </p>
                {tasks.filter((t) => t.projectId === showDetail.projectId)
                  .length === 0 ? (
                  <p className="text-muted-foreground text-xs">Sin tareas</p>
                ) : (
                  <div className="space-y-1.5">
                    {tasks
                      .filter((t) => t.projectId === showDetail.projectId)
                      .map((t) => (
                        <div
                          key={t.taskId}
                          className="flex items-center gap-2 text-xs p-2 bg-muted/40 rounded-lg"
                        >
                          <span className="flex-1 line-clamp-1">
                            {t.description}
                          </span>
                          <Badge
                            variant={
                              t.status === "done" ? "default" : "secondary"
                            }
                            className="text-[10px]"
                          >
                            {t.status}
                          </Badge>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDetail(null)}>
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* ── Delete Confirm ────────────────────────────────── */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar proyecto?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará el proyecto permanentemente. Las tareas
              asociadas permanecerán pero sin proyecto asignado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/80 gap-2"
            >
              {loading && <Spinner className="w-4 h-4" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
