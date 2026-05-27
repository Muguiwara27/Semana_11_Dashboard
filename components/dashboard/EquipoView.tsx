"use client";

import { useState } from "react";
import { useApp, TeamMember, MemberRole } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
  Plus,
  Pencil,
  Trash2,
  CalendarIcon,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import { es as rdpEs } from "react-day-picker/locale";
import { es } from "date-fns/locale";

const roleLabels: Record<MemberRole, string> = {
  admin: "Admin",
  manager: "Manager",
  developer: "Developer",
  designer: "Designer",
  qa: "QA",
};

const roleColors: Record<MemberRole, string> = {
  admin: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  manager: "bg-violet-500/20 text-violet-400 border-violet-500/30",
  developer: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  designer: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  qa: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

const emptyForm = {
  role: "developer" as MemberRole,
  name: "",
  email: "",
  position: "",
  birthdate: "",
  phone: "",
  projectId: "",
  isActive: true,
};

export function EquipoView() {
  const { members, projects, addMember, updateMember, deleteMember } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [errors, setErrors] = useState<string[]>([]);
  const [birthOpen, setBirthOpen] = useState(false);

  const validate = () => {
    const e: string[] = [];
    if (!formData.name.trim()) e.push("El nombre es obligatorio.");
    if (!formData.email.trim()) e.push("El email es obligatorio.");
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.push("El formato de email no es válido.");
    if (!formData.position.trim()) e.push("El cargo es obligatorio.");
    return e;
  };

  const openCreate = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setErrors([]);
    setShowForm(true);
  };

  const openEdit = (m: TeamMember) => {
    setEditingId(m.userId);
    setFormData({
      role: m.role,
      name: m.name,
      email: m.email,
      position: m.position,
      birthdate: m.birthdate,
      phone: m.phone,
      projectId: m.projectId,
      isActive: m.isActive,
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
      updateMember(editingId, formData);
    } else {
      addMember(formData);
    }
    setLoading(false);
    setShowForm(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    deleteMember(deleteId);
    setLoading(false);
    setDeleteId(null);
  };

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {members.length} miembro{members.length !== 1 ? "s" : ""} registrado{members.length !== 1 ? "s" : ""}
        </p>
        <Button id="add-member-btn" onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" />
          Nuevo Miembro
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/60 bg-muted/30">
              <TableHead>Nombre</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Proyecto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => {
              const project = projects.find((p) => p.projectId === m.projectId);
              return (
                <TableRow key={m.userId} className="border-border/40 hover:bg-muted/20">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                        {m.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.phone}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {m.email}
                  </TableCell>
                  <TableCell className="text-sm">{m.position}</TableCell>
                  <TableCell>
                    <Badge className={roleColors[m.role]}>
                      {roleLabels[m.role]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {project?.name ?? <span className="text-muted-foreground/50">—</span>}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        m.isActive
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {m.isActive ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:bg-accent"
                        onClick={() => openEdit(m)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:bg-destructive/10 text-destructive"
                        onClick={() => setDeleteId(m.userId)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* ── Create / Edit Dialog ──────────────────────────── */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Editar Miembro" : "Nuevo Miembro del Equipo"}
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="m-name">Nombre completo *</Label>
                <Input
                  id="m-name"
                  placeholder="Juan Pérez"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="m-email">Email *</Label>
                <Input
                  id="m-email"
                  type="email"
                  placeholder="correo@empresa.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="m-position">Cargo *</Label>
                <Input
                  id="m-position"
                  placeholder="Senior Developer"
                  value={formData.position}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, position: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="m-phone">Teléfono</Label>
                <Input
                  id="m-phone"
                  placeholder="+51 999 999 999"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label>Rol</Label>
                <Select
                  value={formData.role}
                  onValueChange={(v) =>
                    setFormData((p) => ({ ...p, role: v as MemberRole }))
                  }
                >
                  <SelectTrigger id="m-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(roleLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Proyecto Asignado</Label>
                <Select
                  value={formData.projectId || "none"}
                  onValueChange={(v) =>
                    setFormData((p) => ({ ...p, projectId: v === "none" ? "" : v }))
                  }
                >
                  <SelectTrigger id="m-project">
                    <SelectValue placeholder="Sin proyecto" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin proyecto</SelectItem>
                    {projects.map((p) => (
                      <SelectItem key={p.projectId} value={p.projectId}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Birthdate Calendar */}
              <div className="space-y-1.5 col-span-2">
                <Label>Fecha de Nacimiento</Label>
                <Popover open={birthOpen} onOpenChange={setBirthOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id="m-birthdate"
                      variant="outline"
                      className="w-full justify-start gap-2 font-normal"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      {formData.birthdate
                        ? format(
                            new Date(formData.birthdate + "T00:00:00"),
                            "dd 'de' MMMM, yyyy"
                          )
                        : "Seleccionar fecha"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={
                        formData.birthdate
                          ? new Date(formData.birthdate + "T00:00:00")
                          : undefined
                      }
                      onSelect={(d) => {
                        if (d) {
                          setFormData((p) => ({
                            ...p,
                            birthdate: format(d, "yyyy-MM-dd"),
                          }));
                          setBirthOpen(false);
                        }
                      }}
                      locale={rdpEs}
                      captionLayout="dropdown"
                      defaultMonth={new Date(1995, 0)}
                      className="rounded-lg border"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* isActive switch */}
              <div className="col-span-2 flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/40">
                <Switch
                  id="m-isactive"
                  checked={formData.isActive}
                  onCheckedChange={(v) =>
                    setFormData((p) => ({ ...p, isActive: v }))
                  }
                />
                <Label htmlFor="m-isactive" className="cursor-pointer">
                  Miembro activo
                </Label>
                <Badge
                  className={
                    formData.isActive
                      ? "ml-auto bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      : "ml-auto bg-muted text-muted-foreground"
                  }
                >
                  {formData.isActive ? "Activo" : "Inactivo"}
                </Badge>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={loading} className="gap-2">
              {loading && <Spinner className="w-4 h-4" />}
              {editingId ? "Guardar cambios" : "Agregar miembro"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm ────────────────────────────────── */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar miembro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará al miembro del equipo permanentemente.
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
