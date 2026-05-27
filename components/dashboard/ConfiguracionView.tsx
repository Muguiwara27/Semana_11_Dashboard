"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Settings,
  Globe,
  Bell,
  Clock,
  Save,
  CheckCircle2,
  AlertCircle,
  Palette,
} from "lucide-react";

export function ConfiguracionView() {
  const { settings, updateSettings } = useApp();
  const [form, setForm] = useState({ ...settings });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const validate = () => {
    const e: string[] = [];
    if (!form.appName.trim()) e.push("El nombre de la aplicación es obligatorio.");
    if (form.autoSaveInterval < 5 || form.autoSaveInterval > 600)
      e.push("El intervalo de guardado debe estar entre 5 y 600 segundos.");
    if (form.itemsPerPage < 5 || form.itemsPerPage > 50)
      e.push("El número de ítems por página debe estar entre 5 y 50.");
    return e;
  };

  const handleSave = async () => {
    const errs = validate();
    if (errs.length) { setErrors(errs); setSaved(false); return; }
    setErrors([]);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    updateSettings(form);
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setForm({ ...settings });
    setErrors([]);
    setSaved(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Validation errors */}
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

      {/* Success message */}
      {saved && (
        <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <AlertTitle>Configuración guardada</AlertTitle>
          <AlertDescription>
            Los cambios se han aplicado correctamente.
          </AlertDescription>
        </Alert>
      )}

      {/* General settings */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="w-4 h-4 text-primary" />
            General
          </CardTitle>
          <CardDescription>
            Configuración general de la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cfg-appname">Nombre de la Aplicación</Label>
            <Input
              id="cfg-appname"
              placeholder="ProjectHub"
              value={form.appName}
              onChange={(e) =>
                setForm((p) => ({ ...p, appName: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Ítems por página (tablas)</Label>
            <Select
              value={String(form.itemsPerPage)}
              onValueChange={(v) =>
                setForm((p) => ({ ...p, itemsPerPage: Number(v) }))
              }
            >
              <SelectTrigger id="cfg-itemsperpage">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="8">8</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="w-4 h-4 text-primary" />
            Apariencia
          </CardTitle>
          <CardDescription>
            Configura el tema visual de la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tema</Label>
            <Select
              value={form.theme}
              onValueChange={(v) =>
                setForm((p) => ({ ...p, theme: v as "dark" | "light" }))
              }
            >
              <SelectTrigger id="cfg-theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dark">🌙 Oscuro</SelectItem>
                <SelectItem value="light">☀️ Claro</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Nota: El tema actual es violet/dark aplicado globalmente.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Locale */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" />
            Idioma y Región
          </CardTitle>
          <CardDescription>
            Configura el idioma y la zona horaria.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Idioma</Label>
            <Select
              value={form.language}
              onValueChange={(v) => setForm((p) => ({ ...p, language: v }))}
            >
              <SelectTrigger id="cfg-lang">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="es">🇵🇪 Español</SelectItem>
                <SelectItem value="en">🇺🇸 English</SelectItem>
                <SelectItem value="pt">🇧🇷 Português</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Zona Horaria</Label>
            <Select
              value={form.timezone}
              onValueChange={(v) => setForm((p) => ({ ...p, timezone: v }))}
            >
              <SelectTrigger id="cfg-timezone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="America/Lima">America/Lima (UTC-5)</SelectItem>
                <SelectItem value="America/Bogota">America/Bogota (UTC-5)</SelectItem>
                <SelectItem value="America/Santiago">America/Santiago (UTC-3)</SelectItem>
                <SelectItem value="America/Mexico_City">America/Mexico_City (UTC-6)</SelectItem>
                <SelectItem value="America/Buenos_Aires">America/Buenos_Aires (UTC-3)</SelectItem>
                <SelectItem value="UTC">UTC (UTC+0)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications & Auto-save */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            Notificaciones y Guardado
          </CardTitle>
          <CardDescription>
            Configura alertas y comportamiento de guardado automático.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/40">
            <div>
              <Label htmlFor="cfg-notif" className="cursor-pointer font-medium">
                Notificaciones
              </Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Recibe alertas de tareas críticas y plazos próximos.
              </p>
            </div>
            <Switch
              id="cfg-notif"
              checked={form.notificationsEnabled}
              onCheckedChange={(v) =>
                setForm((p) => ({ ...p, notificationsEnabled: v }))
              }
            />
          </div>

          <Separator />

          <div className="space-y-1.5">
            <Label htmlFor="cfg-autosave" className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              Intervalo de guardado automático (segundos)
            </Label>
            <Input
              id="cfg-autosave"
              type="number"
              min={5}
              max={600}
              value={form.autoSaveInterval}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  autoSaveInterval: Number(e.target.value),
                }))
              }
            />
            <p className="text-xs text-muted-foreground">
              Rango permitido: 5 – 600 segundos.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pb-6">
        <Button variant="outline" onClick={handleReset}>
          Restablecer
        </Button>
        <Button onClick={handleSave} disabled={loading} className="gap-2 min-w-[140px]">
          {loading ? (
            <>
              <Spinner className="w-4 h-4" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Guardar Cambios
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
