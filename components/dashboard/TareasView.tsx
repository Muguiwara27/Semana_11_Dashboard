"use client";

import { useState, useMemo } from "react";
import { useApp, Task, TaskStatus, TaskPriority } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { Plus, Pencil, Trash2, CalendarIcon, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { es as rdpEs } from "react-day-picker/locale";
import { es } from "date-fns/locale";

const statusConfig: Record<TaskStatus, { label: string; className: string }> =
  {
    todo: { label: "Por hacer", className: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
    "in-progress": { label: "En progreso", className: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
    done: { label: "Completada", className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
    blocked: { label: "Bloqueada", className: "bg-rose-500/20 text-rose-400 border-rose-500/30" },
  };

const priorityConfig: Record<TaskPriority, { label: string; className: string }> =
  {
    low: { label: "Baja", className: "bg-slate-500/20 text-slate-400" },
    medium: { label: "Media", className: "bg-amber-500/20 text-amber-400" },
    high: { label: "Alta", className: "bg-orange-500/20 text-orange-400" },
    critical: { label: "Crítica", className: "bg-rose-500/20 text-rose-400" },
  };

const ITEMS_PER_PAGE = 8;

const emptyForm = {
  description: "",
  projectId: "",
  status: "todo" as TaskStatus,
  priority: "medium" as TaskPriority,
  userId: "",
  deadline: "",
};

export function TareasView() {
  const { tasks, projects, members, addTask, updateTask, deleteTask } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [errors, setErrors] = useState<string[]>([]);
  const [deadlineOpen, setDeadlineOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const statusOk = filterStatus === "all" || t.status === filterStatus;
      const priorityOk =
        filterPriority === "all" || t.priority === filterPriority;
      return statusOk && priorityOk;
    });
  }, [tasks, filterStatus, filterPriority]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / ITEMS_PER_PAGE));
  const pagedTasks = filteredTasks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const validate = () => {
    const e: string[] = [];
    if (!formData.description.trim())
      e.push("La descripción de la tarea es obligatoria.");
    if (!formData.projectId) e.push("Debe seleccionar un proyecto.");
    if (!formData.userId) e.push("Debe asignar un responsable.");
    return e;
  };

  const openCreate = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setErrors([]);
    setShowForm(true);
  };

  const openEdit = (t: Task) => {
    setEditingId(t.taskId);
    setFormData({
      description: t.description,
      projectId: t.projectId,
      status: t.status,
      priority: t.priority,
      userId: t.userId,
      deadline: t.deadline,
    });
    setErrors([]);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (errs.length) { setErrors(errs); return; }
    setErrors([]);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    if (editingId) {
      updateTask(editingId, formData);
    } else {
      addTask(formData);
    }
    setLoading(false);
    setShowForm(false);
    setCurrentPage(1);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    deleteTask(deleteId);
    setLoading(false);
    setDeleteId(null);
    if (pagedTasks.length === 1 && currentPage > 1) {
      setCurrentPage((p) => p - 1);
    }
  };

  // Build page numbers array
  const pageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("ellipsis");
      for (
        let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++
      ) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v); setCurrentPage(1); }}>
            <SelectTrigger className="w-36 h-8 text-xs" id="filter-status">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="todo">Por hacer</SelectItem>
              <SelectItem value="in-progress">En progreso</SelectItem>
              <SelectItem value="done">Completada</SelectItem>
              <SelectItem value="blocked">Bloqueada</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterPriority} onValueChange={(v) => { setFilterPriority(v); setCurrentPage(1); }}>
            <SelectTrigger className="w-36 h-8 text-xs" id="filter-priority">
              <SelectValue placeholder="Prioridad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las prioridades</SelectItem>
              <SelectItem value="low">Baja</SelectItem>
              <SelectItem value="medium">Media</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
              <SelectItem value="critical">Crítica</SelectItem>
            </SelectContent>
          </Select>

          <span className="text-xs text-muted-foreground">
            {filteredTasks.length} tarea{filteredTasks.length !== 1 ? "s" : ""}
          </span>
        </div>

        <Button id="add-task-btn" onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" />
          Nueva Tarea
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/60 bg-muted/30">
              <TableHead className="w-[35%]">Descripción</TableHead>
              <TableHead>Proyecto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Prioridad</TableHead>
              <TableHead>Asignado</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedTasks.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-10 text-muted-foreground"
                >
                  No hay tareas que coincidan con los filtros.
                </TableCell>
              </TableRow>
            ) : (
              pagedTasks.map((t) => {
                const project = projects.find((p) => p.projectId === t.projectId);
                const member = members.find((m) => m.userId === t.userId);
                return (
                  <TableRow
                    key={t.taskId}
                    className="border-border/40 hover:bg-muted/20"
                  >
                    <TableCell className="text-sm font-medium max-w-[200px]">
                      <p className="line-clamp-2">{t.description}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {project?.name ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusConfig[t.status].className}>
                        {statusConfig[t.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={priorityConfig[t.priority].className}>
                        {priorityConfig[t.priority].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {member?.name.split(" ")[0] ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {t.deadline || "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 hover:bg-accent"
                          onClick={() => openEdit(t)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 hover:bg-destructive/10 text-destructive"
                          onClick={() => setDeleteId(t.taskId)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Pagination ────────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Página {currentPage} de {totalPages} · mostrando{" "}
            {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredTasks.length)} de{" "}
            {filteredTasks.length}
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-disabled={currentPage === 1}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {pageNumbers().map((p, i) =>
                p === "ellipsis" ? (
                  <PaginationItem key={`e${i}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={p}>
                    <PaginationLink
                      isActive={p === currentPage}
                      onClick={() => setCurrentPage(p as number)}
                      className="cursor-pointer"
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  aria-disabled={currentPage === totalPages}
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* ── Create / Edit Dialog ──────────────────────────── */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar Tarea" : "Nueva Tarea"}
            </DialogTitle>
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
              <Label htmlFor="t-desc">Descripción *</Label>
              <Textarea
                id="t-desc"
                placeholder="Describe la tarea..."
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Proyecto *</Label>
                <Select
                  value={formData.projectId || "none"}
                  onValueChange={(v) =>
                    setFormData((p) => ({ ...p, projectId: v === "none" ? "" : v }))
                  }
                >
                  <SelectTrigger id="t-project">
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Seleccionar...</SelectItem>
                    {projects.map((p) => (
                      <SelectItem key={p.projectId} value={p.projectId}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Responsable *</Label>
                <Select
                  value={formData.userId || "none"}
                  onValueChange={(v) =>
                    setFormData((p) => ({ ...p, userId: v === "none" ? "" : v }))
                  }
                >
                  <SelectTrigger id="t-user">
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Seleccionar...</SelectItem>
                    {members.map((m) => (
                      <SelectItem key={m.userId} value={m.userId}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Estado</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) =>
                    setFormData((p) => ({ ...p, status: v as TaskStatus }))
                  }
                >
                  <SelectTrigger id="t-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusConfig).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Prioridad</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(v) =>
                    setFormData((p) => ({ ...p, priority: v as TaskPriority }))
                  }
                >
                  <SelectTrigger id="t-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(priorityConfig).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Deadline Calendar */}
            <div className="space-y-1.5">
              <Label>Fecha límite (Deadline)</Label>
              <Popover open={deadlineOpen} onOpenChange={setDeadlineOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="t-deadline"
                    variant="outline"
                    className="w-full justify-start gap-2 font-normal"
                  >
                    <CalendarIcon className="w-4 h-4" />
                    {formData.deadline
                      ? format(
                          new Date(formData.deadline + "T00:00:00"),
                          "dd 'de' MMMM, yyyy",
                          { locale: es }
                        )
                      : "Seleccionar fecha límite"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={
                      formData.deadline
                        ? new Date(formData.deadline + "T00:00:00")
                        : undefined
                    }
                    onSelect={(d) => {
                      if (d) {
                        setFormData((p) => ({
                          ...p,
                          deadline: format(d, "yyyy-MM-dd"),
                        }));
                        setDeadlineOpen(false);
                      }
                    }}
                    locale={rdpEs}
                    className="rounded-lg border"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={loading} className="gap-2">
              {loading && <Spinner className="w-4 h-4" />}
              {editingId ? "Guardar cambios" : "Crear tarea"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm ────────────────────────────────── */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar tarea?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará la tarea permanentemente.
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
